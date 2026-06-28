import { AIReviewerRequest, AIFlashcardsRequest, AIQuizRequest } from "./types";

export const aiPrompts = {
  /**
   * Constructs the structured prompt for reviewer summary generation.
   */
  buildReviewerPrompt: (req: AIReviewerRequest): string => {
    return `
You are an expert academic study assistant. Your task is to process notes and generate a structured study reviewer.

[Context]
Subject/Category: ${req.category}
Reviewer Title: ${req.title}

[User Notes Content]
"""
${req.notesContent}
"""

[Instructions]
1. Generate a comprehensive "summary" explaining the concepts clearly in Markdown. Use header tags (### and ####) for sections.
2. Identify and list the "keyConcepts" (at least 3 items) as a plain array.
3. Extract "importantTerms" (at least 3 pairs) consisting of key terms and their respective definitions.
4. Output your response STRICTLY as a valid JSON object matching the following structure:
{
  "summary": "string in Markdown format",
  "keyConcepts": ["concept 1", "concept 2"],
  "importantTerms": [{"term": "term 1", "definition": "definition 1"}]
}
Do not wrap your response in markdown code blocks like \`\`\`json, just return raw JSON text.
`.trim();
  },

  /**
   * Constructs the structured prompt for flashcard generation.
   */
  buildFlashcardPrompt: (req: AIFlashcardsRequest): string => {
    return `
You are an expert study assistant. Based on the reviewer content below, generate a study pack of 3-5 flashcards to support active recall.

[Reviewer Title]
${req.title}

[Reviewer Summary Content]
"""
${req.reviewerContent}
"""

[Instructions]
1. Formulate clear questions that test comprehension of core terms, concepts, and relationships.
2. Provide concise, objective, and accurate answers.
3. Output your response STRICTLY as a valid JSON object matching the following structure:
{
  "flashcards": [
    { "question": "Question text here?", "answer": "Concise answer text here." }
  ]
}
Do not wrap your response in markdown code blocks like \`\`\`json, just return raw JSON text.
`.trim();
  },

  /**
   * Constructs the structured prompt for quiz question generation.
   */
  buildQuizPrompt: (req: AIQuizRequest): string => {
    return `
You are an expert quiz coordinator. Create a practice quiz of exactly 3 multiple-choice questions to evaluate knowledge retention of the reviewer content.

[Reviewer Title]
${req.title}

[Reviewer Summary Content]
"""
${req.reviewerContent}
"""

[Instructions]
1. Each question must offer exactly 4 options. Only one option should be correct.
2. Ensure the correct option's index varies across questions (0 to 3, representing a, b, c, d).
3. Distractors (wrong options) must be realistic and related to the material.
4. Output your response STRICTLY as a valid JSON object matching the following structure:
{
  "title": "Practice Quiz Title",
  "questions": [
    {
      "question": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 1
    }
  ]
}
Do not wrap your response in markdown code blocks like \`\`\`json, just return raw JSON text.
`.trim();
  },
};
