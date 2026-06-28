import { jsonrepair } from "npm:jsonrepair";

export async function runQAPass(
  rawTextPayload: string,
  apiKey: string
): Promise<{ payload: any; tokens: any }> {

  const prompt = `You are a strict QA Educational Reviewer.
You are reviewing a V3.5 AI-generated study pack for hallucinations, completeness, duplicates, JSON validity, and pedagogical strength.

Here is the generated JSON (which may be malformed or truncated):
"""
${rawTextPayload}
"""

QA Checklist & Actions:
1. JSON Validity: Fix any structural issues.
2. Missing Fields: Ensure metadata, flashcards, and quiz exist.
3. Duplicates: Remove duplicate concepts, flashcards, or quiz questions.
4. Hallucinations / Unsupported claims: If a flashcard or quiz explanation feels fabricated, delete it or tone it down.
5. Bloom Distribution: Ensure quiz questions cover various Bloom's levels.
6. Explanations: Ensure explanations cover BOTH correct and incorrect options.

If the output is mostly fine, make the necessary minor corrections and return the full JSON object exactly matching the schema.
Ensure the returned object contains the "reviewer", "flashcards", and "quiz" properties.

Return ONLY the corrected JSON object.`;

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
      temperature: 0.2, // Low temp for QA
      max_tokens: 8000,
    }),
  });

  if (!response.ok) {
    throw new Error(`QA Pass failed: ${await response.text()}`);
  }

  const data = await response.json();
  let cleaned = data.choices[0]?.message?.content || "";
  
  if (cleaned.includes("```json")) {
    const match = cleaned.match(/```json\s*([\s\S]*?)\s*```/);
    if (match && match[1]) cleaned = match[1].trim();
  }

  try {
    return { payload: JSON.parse(cleaned), tokens: data.usage || {} };
  } catch (err: any) {
    console.warn("[QA Pass] Initial JSON.parse failed, attempting jsonrepair. Error:", err.message);
    const repaired = jsonrepair(cleaned);
    return { payload: JSON.parse(repaired), tokens: data.usage || {} };
  }
}
