import {
  AIReviewerRequest,
  AIReviewerResponse,
  AIFlashcardsRequest,
  AIFlashcardsResponse,
  AIQuizRequest,
  AIQuizResponse,
} from "./types";
import { aiPrompts } from "./prompts";

/**
 * Placeholder AI API Client.
 * Simulates invoking a secure remote AI model/proxy. Forwards request parameters
 * through the prompt builders and resolves realistic mock data with simulated network latency.
 */
export const aiClient = {
  /**
   * Simulates calling an LLM endpoint to generate a reviewer summary, concepts, and terms.
   */
  generateReviewerData: async (req: AIReviewerRequest): Promise<AIReviewerResponse> => {
    // 1. Build the prompt (printed for debugging/verification purposes)
    const prompt = aiPrompts.buildReviewerPrompt(req);
    console.log(`[AI CLIENT MOCK] Constructed Reviewer Prompt:\n${prompt}`);

    // 2. Simulate API request network latency
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // 3. Extract text paragraphs to form realistic content
    const paragraphs = req.notesContent
      .split("\n")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    let summaryText = "";
    if (paragraphs.length > 0) {
      summaryText = paragraphs
        .map((p, index) => {
          if (index === 0) return `#### 🔍 Core Concept\nIn the study of **${req.category}**, the fundamental premise of **${req.title}** is centered on: ${p}`;
          if (index === 1) return `#### 🛠️ Key Mechanism\nAn essential workflow or mechanism to understand here is: ${p}`;
          return `#### 💡 Additional Insights\nFurther critical context reveals that: ${p}`;
        })
        .join("\n\n");
    } else {
      summaryText = `#### 🔍 Core Concept\nNo raw content was provided for this reviewer. Please update the note with detailed study material.`;
    }

    // 4. Extract concepts (sentences > 20 characters)
    const sentences = req.notesContent
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20);

    const keyConcepts = sentences.slice(0, 3).map((s, idx) => `Takeaway ${idx + 1}: ${s}.`);
    if (keyConcepts.length === 0) {
      keyConcepts.push(`Core Topic: Reviewing the fundamentals of ${req.title} within ${req.category}.`);
      keyConcepts.push(`Key Terminology: Familiarizing with standard vocabulary and structures.`);
    }

    // 5. Extract terms
    const importantTerms = sentences.slice(0, 2).map((s) => {
      const words = s.split(" ");
      const term = words.slice(0, 2).join(" ") || req.title;
      return { term, definition: s + "." };
    });

    if (importantTerms.length === 0) {
      importantTerms.push({
        term: req.title,
        definition: `The central theme under review in ${req.category}.`,
      });
    }

    return {
      summary: summaryText,
      keyConcepts,
      importantTerms,
    };
  },

  /**
   * Simulates calling an LLM endpoint to generate a set of flashcards.
   */
  generateFlashcardsData: async (req: AIFlashcardsRequest): Promise<AIFlashcardsResponse> => {
    const prompt = aiPrompts.buildFlashcardPrompt(req);
    console.log(`[AI CLIENT MOCK] Constructed Flashcard Prompt:\n${prompt}`);

    // Simulate API request network latency
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Sample flashcards
    return {
      flashcards: [
        {
          question: `What is the primary learning objective or theme of "${req.title}"?`,
          answer: `To examine and understand the core relationships and mechanics presented in the study guide.`,
        },
        {
          question: `Explain a primary mechanism detailed in the notes for "${req.title}".`,
          answer: `It describes a sequence of concepts and takeaways crucial for active study recall.`,
        },
        {
          question: `How should you review the notes on "${req.title}" for best results?`,
          answer: `By reviewing the structured overview, actively testing with flashcards, and taking the assessment quiz.`,
        },
      ],
    };
  },

  /**
   * Simulates calling an LLM endpoint to generate quiz questions.
   */
  generateQuizData: async (req: AIQuizRequest): Promise<AIQuizResponse> => {
    const prompt = aiPrompts.buildQuizPrompt(req);
    console.log(`[AI CLIENT MOCK] Constructed Quiz Prompt:\n${prompt}`);

    // Simulate API request network latency
    await new Promise((resolve) => setTimeout(resolve, 1800));

    return {
      title: `${req.title} Quiz`,
      questions: [
        {
          question: `Regarding the content of "${req.title}", which of the following is true?`,
          options: [
            "The subject matter is obsolete and no longer taught.",
            "It outlines core mechanics, takeaways, and definitions.",
            "It consists of randomly compiled data points.",
            "It requires specialized environment architectures to review.",
          ],
          correctAnswer: 1,
        },
        {
          question: `What is the correct active recall strategy for studying "${req.title}"?`,
          options: [
            "Reading paragraphs repeatedly without questioning.",
            "Taking interactive flashcard and multiple-choice quiz reviews.",
            "Copying the entire text manually onto paper.",
            "Discarding terms and definition sections.",
          ],
          correctAnswer: 1,
        },
        {
          question: `Which component evaluates your retention score at the end of the module?`,
          options: [
            "The print-ready PDF summary doc.",
            "The active recall flashcard strip.",
            "The multiple-choice Practice Quiz.",
            "The note draft composition workspace.",
          ],
          correctAnswer: 2,
        },
      ],
    };
  },
};
