export interface ExtractedKnowledge {
  concepts: string[];
  definitions: { term: string; definition: string }[];
  facts: string[];
  examples: string[];
  relationships: string[];
  sourceChunk: number;
}

export async function extractKnowledgeFromChunk(
  chunkContent: string, 
  chunkId: number, 
  apiKey: string
): Promise<{ knowledge: ExtractedKnowledge; tokens: any }> {
  const prompt = `You are an AI Knowledge Extractor. Your task is to extract raw structured knowledge from the provided text chunk.

DO NOT generate summaries, quizzes, flashcards, or study guides.
ONLY extract raw facts, definitions, concepts, examples, and relationships exactly as they appear in the text.
Do not invent facts.

TEXT CHUNK:
"""
${chunkContent}
"""

Return a strict JSON object matching this schema:
{
  "concepts": ["Concept 1", "Concept 2"],
  "definitions": [{"term": "Term 1", "definition": "Definition 1"}],
  "facts": ["Fact 1", "Fact 2"],
  "examples": ["Example 1"],
  "relationships": ["Concept A relates to Concept B because..."]
}`;

  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.2, // Low temp for extraction
      max_tokens: 3000,
    }),
  });

  if (!response.ok) {
    throw new Error(`Extraction failed for chunk ${chunkId}: ${await response.text()}`);
  }

  const data = await response.json();
  let rawText = data.choices?.[0]?.message?.content || "{}";
  
  // Clean markdown fences
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    const match = cleaned.match(/^(?:```[a-zA-Z]*\n?)([\s\S]*?)(?:\n?```)$/);
    if (match && match[1]) cleaned = match[1].trim();
  }

  const parsed = JSON.parse(cleaned);

  const knowledge: ExtractedKnowledge = {
    concepts: Array.isArray(parsed.concepts) ? parsed.concepts.filter((c:any) => typeof c === 'string') : [],
    definitions: Array.isArray(parsed.definitions) ? parsed.definitions : [],
    facts: Array.isArray(parsed.facts) ? parsed.facts.filter((c:any) => typeof c === 'string') : [],
    examples: Array.isArray(parsed.examples) ? parsed.examples.filter((c:any) => typeof c === 'string') : [],
    relationships: Array.isArray(parsed.relationships) ? parsed.relationships.filter((c:any) => typeof c === 'string') : [],
    sourceChunk: chunkId
  };

  return { knowledge, tokens: data.usage || {} };
}
