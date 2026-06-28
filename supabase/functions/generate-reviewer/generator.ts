import { UnifiedKnowledgeGraph } from "./merger.ts";

export async function generateMasterReviewer(
  unifiedKnowledge: UnifiedKnowledgeGraph,
  title: string,
  category: string,
  apiKey: string
): Promise<{ rawText: string; tokens: any }> {

  // We convert the graph to a JSON string to pass to the LLM
  // We limit how much we send if it's massively huge, but it should be structured now
  const knowledgeString = JSON.stringify(unifiedKnowledge, null, 2);

  const prompt = `You are an elite AI Learning Coach and Educational Architect.
Your task is to generate a comprehensive V3.5 Study Pack based ONLY on the following unified Knowledge Graph extracted from the user's document.

SUBJECT: "${title}"
CATEGORY: "${category}"

MERGED KNOWLEDGE GRAPH:
"""
${knowledgeString}
"""

CRITICAL RULES:
1. ONLY use information present in the Knowledge Graph. Do not invent academic facts.
2. If facts are missing, state "Not enough information was provided."
3. Calculate difficulty using Bloom's Taxonomy (Remember=Easy, Understand=Easy, Apply=Medium, Analyze=Hard, Evaluate/Create=Expert).
4. Preserve the 'source' properties and 'confidenceScore' calculations already provided in the Knowledge Graph. Attach them to the final output.
5. Create a structured Dependency Graph showing how topics relate.
6. Weak Topics should remain an empty array.

OUTPUT FORMAT:
Return ONLY raw JSON matching this schema:
{
  "reviewer": {
    "title": "[${category}] ${title}",
    "summary": "Full Markdown document with: Learning Objectives, Big Picture Overview, Core Concepts, Examples, Common Mistakes, Memory Tricks, Connections, Quick Review, Exam Tips, Key Takeaways, One Minute Review, Five Minute Review, Exam Cheat Sheet. Preserve sources.",
    "keyConcepts": [ "**Concept Name**: Explanation", "..." ],
    "importantTerms": [ { "term": "...", "definition": "...", "source": {"chunk": 1}, "confidence": 0.95 } ],
    "metadata": {
      "studyPlan": { "estimatedStudyTime": "...", "sessions": [{"day": 1, "goal": "..."}] },
      "weakTopics": [],
      "dependencyGraph": { "nodes": ["A", "B"], "edges": ["A -> B"] },
      "generationMetadata": {
        "processingStrategy": "Map-Reduce",
        "chunksProcessed": ${unifiedKnowledge.totalChunks},
        "qaPass": false,
        "duplicatesRemoved": 0
      }
    }
  },
  "flashcards": [
    { "question": "", "answer": "", "difficulty": "Easy|Medium|Hard", "category": "", "source": {"chunk": 1}, "confidence": 0.95, "memoryHint": "", "relatedConcept": "" }
  ],
  "quiz": {
    "title": "${title} Quiz",
    "questions": [
      { "question": "", "options": ["", "", "", ""], "correctAnswer": 0, "difficulty": "Hard", "bloomsTaxonomyLevel": "Analyze", "explanation": "Correct because... Wrong A because...", "source": {"chunk": 1}, "confidence": 0.95 }
    ]
  }
}

DYNAMIC SIZING:
If chunksProcessed=1: generate 3-5 flashcards, 3 quiz questions.
If chunksProcessed>=2: 8-15 flashcards, 8-10 quiz questions.
CRITICAL: To prevent AI output truncation, NEVER generate more than 15 flashcards or 10 quiz questions. Your markdown summary MUST be extremely concise, using brief bullet points. Quality over quantity.
Do NOT generate unnecessary repetition. Quality over quantity.
`;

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
      temperature: 0.6,
      max_tokens: 8000,
    }),
  });

  if (!response.ok) {
    throw new Error(`Master generation failed: ${await response.text()}`);
  }

  const data = await response.json();
  let rawText = data.choices?.[0]?.message?.content || "{}";
  
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    const match = cleaned.match(/^(?:```[a-zA-Z]*\n?)([\s\S]*?)(?:\n?```)$/);
    if (match && match[1]) cleaned = match[1].trim();
  }

  return { rawText: cleaned, tokens: data.usage || {} };
}
