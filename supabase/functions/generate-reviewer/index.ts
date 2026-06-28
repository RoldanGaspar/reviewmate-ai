/// <reference path="../deno.d.ts" />
import { createClient } from "npm:@supabase/supabase-js@2";
import pdf from "npm:pdf-parse@1.1.1";
import mammoth from "npm:mammoth@1.6.0";
import { Buffer } from "node:buffer";
import { jsonrepair } from "npm:jsonrepair";

import { chunkText } from "./chunker.ts";
import { extractKnowledgeFromChunk, ExtractedKnowledge } from "./extractor.ts";
import { mergeKnowledge } from "./merger.ts";
import { generateMasterReviewer } from "./generator.ts";
import { runQAPass } from "./qa.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const startTime = Date.now();

  try {
    let requestBody: any;
    try {
      requestBody = await req.json();
    } catch (e: any) {
      return new Response(JSON.stringify({ error: "Invalid JSON" }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 });
    }

    let { title, category, content, storagePath, fileBase64, fileMimeType } = requestBody;
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const apiKey = Deno.env.get("DEEPSEEK_API_KEY");

    if (!apiKey) throw new Error("DeepSeek API key is not configured.");

    // 1. In-Memory Extraction from Base64 (Guest & Logged-In Users)
    if (fileBase64) {
      try {
        console.log(`[V3.5 Pipeline] Extracting text from provided fileBase64 (${fileMimeType})...`);
        const fileBuffer = Buffer.from(fileBase64, 'base64');
        
        if (fileMimeType === "application/pdf") {
          const pdfData = await pdf(fileBuffer);
          content = pdfData.text || content;
        } else if (
          fileMimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
          fileMimeType === "application/msword"
        ) {
          const result = await mammoth.extractRawText({ buffer: fileBuffer });
          content = result.value || content;
        } else {
          // If unsupported, fall back to whatever content placeholder exists
          console.warn("[V3.5 Pipeline] Unsupported base64 mime type:", fileMimeType);
        }
        console.log(`[V3.5 Pipeline] Extraction successful. Text length: ${content.length}`);
      } catch (extractErr: any) {
        console.error("[V3.5 Pipeline] Local Extraction failed:", extractErr.message);
      }
    } 
    // 2. Fallback Storage Extraction (if user uploaded to Supabase but didn't send base64)
    else if (storagePath && supabaseUrl && serviceRoleKey) {
      try {
        console.log(`[V3.5 Pipeline] Extracting text from storagePath: ${storagePath}`);
        const adminClient = createClient(supabaseUrl, serviceRoleKey);
        const { data: fileData, error: downloadError } = await adminClient.storage.from("documents").download(storagePath);
        if (downloadError) throw downloadError;
        if (fileData) {
          const arrayBuffer = await fileData.arrayBuffer();
          const pdfData = await pdf(Buffer.from(arrayBuffer));
          content = pdfData.text || content;
        }
      } catch (pdfErr: any) {
        console.error("[V3.5 Pipeline] PDF Storage Extraction failed:", pdfErr.message);
      }
    }

    if (!title || !category || !content || content.includes("[NEEDS_SERVER_EXTRACTION]")) {
      return new Response(JSON.stringify({ error: "Missing required inputs or extraction failed." }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 });
    }

    // Pipeline Stats
    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    let totalTokens = 0;

    // 2. Semantic Chunking
    console.log("[V3.5 Pipeline] Stage 1: Chunking");
    // For PDFs, texts can be huge. We use 15000 chars per chunk.
    const chunks = chunkText(content, 15000);
    console.log(`[V3.5 Pipeline] Generated ${chunks.length} chunks.`);

    // 3. Knowledge Extraction (Parallel Map)
    console.log("[V3.5 Pipeline] Stage 2: Parallel Extraction");
    // To avoid hitting API rate limits instantly on 40 chunks, we process them in batches of 5.
    const extractions: ExtractedKnowledge[] = [];
    const BATCH_SIZE = 5;
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const batchPromises = batch.map(async (c) => {
        try {
          const res = await extractKnowledgeFromChunk(c.content, c.id, apiKey);
          totalPromptTokens += res.tokens.prompt_tokens || 0;
          totalCompletionTokens += res.tokens.completion_tokens || 0;
          totalTokens += res.tokens.total_tokens || 0;
          return res.knowledge;
        } catch (err: any) {
          console.warn(`Extraction failed for chunk ${c.id}: ${err.message}`);
          return null;
        }
      });
      const batchResults = await Promise.all(batchPromises);
      for (const res of batchResults) {
        if (res) extractions.push(res);
      }
    }

    // 4. Knowledge Merge Engine (Reduce)
    console.log("[V3.5 Pipeline] Stage 3: Merge Knowledge Graph");
    const unifiedKnowledge = mergeKnowledge(extractions, chunks.length);

    // 5. Master AI Generation
    console.log("[V3.5 Pipeline] Stage 4: Master AI Generation");
    const masterRes = await generateMasterReviewer(unifiedKnowledge, title, category, apiKey);
    totalPromptTokens += masterRes.tokens.prompt_tokens || 0;
    totalCompletionTokens += masterRes.tokens.completion_tokens || 0;
    totalTokens += masterRes.tokens.total_tokens || 0;
    let rawPayload = masterRes.rawText;
    let finalPayload: any;

    // 6. QA Validation
    console.log("[V3.5 Pipeline] Stage 5: QA Validation");
    try {
      const qaRes = await runQAPass(rawPayload, apiKey);
      totalPromptTokens += qaRes.tokens.prompt_tokens || 0;
      totalCompletionTokens += qaRes.tokens.completion_tokens || 0;
      totalTokens += qaRes.tokens.total_tokens || 0;
      finalPayload = qaRes.payload;
    } catch (qaErr: any) {
      console.warn("[V3.5 Pipeline] QA Pass failed, falling back to Master Generation parsing:", qaErr.message);
      // Attempt to parse rawPayload if QA fails entirely, repairing truncated JSON
      finalPayload = JSON.parse(jsonrepair(rawPayload));
    }

    // 7. Validation & Sanitization ensuring backward compatibility
    if (!finalPayload.reviewer || !finalPayload.flashcards || !finalPayload.quiz) {
      throw new Error("Final payload missing required root properties.");
    }

    // Ensure metadata exists
    if (!finalPayload.reviewer.metadata) finalPayload.reviewer.metadata = {};
    const processingTimeMs = Date.now() - startTime;
    finalPayload.reviewer.metadata.generationMetadata = {
      model: "DeepSeek Chat",
      pipelineVersion: "3.5",
      promptVersion: "3.5",
      qaVersion: "2.0",
      processingStrategy: "MapReduce",
      chunksProcessed: chunks.length,
      duplicatesRemoved: 0, // Calculated vaguely in merger
      generatedAt: new Date().toISOString(),
      processingTimeMs,
      tokenUsage: {
        input: totalPromptTokens,
        output: totalCompletionTokens,
        total: totalTokens
      }
    };

    // Calculate USD tracking
    const estimatedCostUsd = (totalPromptTokens * 0.00000027) + (totalCompletionTokens * 0.0000011);

    // 8. DB Tracking
    try {
      if (supabaseUrl && serviceRoleKey) {
        const authHeader = req.headers.get("Authorization") || "";
        const jwt = authHeader.replace("Bearer ", "");
        let userId: string | null = null;
        try {
          const payload = JSON.parse(atob(jwt.split(".")[1]));
          userId = payload.sub || null;
        } catch (_) { }

        const adminClient = createClient(supabaseUrl, serviceRoleKey);
        await adminClient.from("token_usage").insert({
          user_id: userId,
          reviewer_title: title,
          category,
          model: "deepseek-chat-v3.5",
          prompt_tokens: totalPromptTokens,
          completion_tokens: totalCompletionTokens,
          total_tokens: totalTokens,
          estimated_cost_usd: estimatedCostUsd,
        });
      }
    } catch (e: any) {
      console.warn("Token tracking save failed.");
    }

    console.log(`[V3.5 Pipeline] Complete! Chunks: ${chunks.length} | Time: ${processingTimeMs}ms | Tokens: ${totalTokens}`);
    return new Response(JSON.stringify(finalPayload), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 });

  } catch (error: any) {
    console.error("[V3.5 Pipeline] Unhandled Error:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 });
  }
});
