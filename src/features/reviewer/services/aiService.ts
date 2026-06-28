import { Alert } from "react-native";
import { supabase } from "../../../lib/supabase";
import { Reviewer, Flashcard, Quiz } from "../../../types";
import { aiClient } from "../../../services/ai/client";

export interface GenerateReviewerResponse {
  reviewer: {
    title: string;
    summary: string;
    keyConcepts: string[];
    importantTerms: { term: string; definition: string }[];
  };
  flashcards: Array<{
    question: string;
    answer: string;
  }>;
  quiz: {
    title: string;
    questions: Array<{
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
  };
}

export const aiService = {
  /**
   * Invokes the Supabase Edge Function to generate the reviewer, flashcards, and quiz package.
   * If the function is unavailable, times out, or returns a broken payload, it gracefully falls back to local structured mock generation.
   */
  generateReviewerPackage: async (
    title: string,
    category: string,
    content: string,
    storagePath?: string
  ): Promise<{ reviewer: Reviewer; flashcards: Flashcard[]; quiz: Quiz }> => {
    try {
      console.log("[aiService] Initiating study guide request to Supabase Edge Function...");
      
      let payloadContent = content;
      let fileBase64 = undefined;
      let fileMimeType = undefined;

      // Handle base64 encoded document text
      if (content.startsWith("[NEEDS_SERVER_EXTRACTION]")) {
        const parts = content.split('\n');
        if (parts.length >= 3) {
          fileMimeType = parts[1];
          fileBase64 = parts.slice(2).join('\n');
          payloadContent = "Extract text from provided file."; // Placeholder for the Edge Function
        }
      }

      const { data, error } = await supabase.functions.invoke<GenerateReviewerResponse>(
        "generate-reviewer",
        {
          body: { 
            title, 
            category, 
            content: payloadContent, 
            storagePath,
            fileBase64,
            fileMimeType
          },
        }
      );

      // 1. If Edge function returned an error block or no data, trigger fallback
      if (error || !data) {
        console.warn("[aiService] Supabase Edge Function returned an error or null data. Activating fallback. Details:", error);
        Alert.alert(
          "⚠️ Generation Error (Mock Fallback)",
          `The cloud function returned an error: ${error?.message || "No data was returned."}\n\nFalling back to local structured mock generation.`,
          [{ text: "OK" }]
        );
        return aiService.generateMockFallback(title, category, content);
      }

      // 2. Client-side deep validation of the payload structure
      const isValid = aiService.validateResponse(data);
      if (!isValid) {
        console.warn("[aiService] Edge Function returned an invalid or incomplete structured study guide.");
        Alert.alert(
          "⚠️ Validation Failed (Mock Fallback)",
          "The AI model output did not match the new structured format guidelines. Falling back to local generation to avoid application issues.",
          [{ text: "OK" }]
        );
        return aiService.generateMockFallback(title, category, content);
      }

      const timestamp = Date.now();
      const reviewerId = `rev-${timestamp}`;

      // 3. Map validated structured response payload to strict Domain Models
      const reviewer: Reviewer = {
        id: reviewerId,
        title: data.reviewer.title.trim() || `[${category}] ${title.trim()}`,
        summary: data.reviewer.summary,
        keyConcepts: data.reviewer.keyConcepts,
        importantTerms: data.reviewer.importantTerms,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const flashcards: Flashcard[] = data.flashcards.map((card, idx) => ({
        id: `card-${timestamp}-${idx}`,
        reviewerId,
        question: card.question.trim(),
        answer: card.answer.trim(),
      }));

      const quiz: Quiz = {
        id: `quiz-${timestamp}`,
        title: data.quiz.title.trim() || `${title} Quiz`,
        reviewerId,
        questions: data.quiz.questions.map((q, idx) => ({
          id: `q-${timestamp}-${idx}`,
          question: q.question?.trim() || "Missing Question",
          options: Array.isArray(q.options) ? q.options.map((opt: string) => opt?.trim() || "") : [],
          correctAnswer: typeof q.correctAnswer === "number" ? q.correctAnswer : 0,
        })),
      };

      console.log("[aiService] Structured study guide package successfully verified, mapped, and ready.");
      return { reviewer, flashcards, quiz };

    } catch (err: any) {
      console.error("[aiService] Edge Function execution failed with exception. Details:", err);
      Alert.alert(
        "⚠️ Server Unreachable (Mock Fallback)",
        `Could not reach the server: ${err?.message || "network request failed"}.\n\nLoaded local fallback data to keep the app working.`,
        [{ text: "OK" }]
      );
      return aiService.generateMockFallback(title, category, content);
    }
  },

  /**
   * Validates the structured schema of the response returned by the Edge Function to ensure reliability.
   */
  validateResponse: (data: any): data is GenerateReviewerResponse => {
    try {
      if (!data) return false;

      // Validate structured reviewer section
      if (!data.reviewer || typeof data.reviewer.title !== "string" || typeof data.reviewer.summary !== "string") {
        console.warn("[aiService] Validation check failed: reviewer title or summary is missing or incorrect.");
        return false;
      }
      
      if (!Array.isArray(data.reviewer.keyConcepts) || !Array.isArray(data.reviewer.importantTerms)) {
        console.warn("[aiService] Validation check failed: keyConcepts or importantTerms arrays are missing.");
        return false;
      }

      // Validate flashcards section
      if (!Array.isArray(data.flashcards) || data.flashcards.length === 0) {
        console.warn("[aiService] Validation check failed: flashcards array is missing or empty.");
        return false;
      }

      // Validate quiz section deep structure
      if (!data.quiz || typeof data.quiz.title !== "string" || !Array.isArray(data.quiz.questions) || data.quiz.questions.length === 0) {
        console.warn("[aiService] Validation check failed: quiz details or questions array is missing.");
        return false;
      }
      
      const hasMalformedQuestions = data.quiz.questions.some((q: any) => !q.question || !Array.isArray(q.options));
      if (hasMalformedQuestions) {
        console.warn("[aiService] Validation check failed: One or more quiz questions are missing options.");
        return false;
      }

      return true;
    } catch (e) {
      console.error("[aiService] Exception occurred during structured response validation:", e);
      return false;
    }
  },

  /**
   * Generates a fully compliant structured mock reviewer package locally.
   */
  generateMockFallback: async (
    title: string,
    category: string,
    content: string
  ): Promise<{ reviewer: Reviewer; flashcards: Flashcard[]; quiz: Quiz }> => {
    console.log("[aiService] Fallback activated: Generating structured mock data.");
    
    // Simulate generation using the new aiClient architecture
    const reviewerData = await aiClient.generateReviewerData({ title, category, notesContent: content });
    const flashcardData = await aiClient.generateFlashcardsData({ title, reviewerContent: content });
    const quizData = await aiClient.generateQuizData({ title, reviewerContent: content });
    
    const timestamp = Date.now();
    const reviewerId = `rev-${timestamp}`;

    const reviewer: Reviewer = {
      id: reviewerId,
      title: `[${category}] ${title}`,
      summary: reviewerData.summary,
      keyConcepts: reviewerData.keyConcepts,
      importantTerms: reviewerData.importantTerms,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const flashcards: Flashcard[] = flashcardData.flashcards.map((f, idx) => ({
      id: `card-${timestamp}-${idx}`,
      reviewerId,
      question: f.question,
      answer: f.answer,
    }));

    const quiz: Quiz = {
      id: `quiz-${timestamp}`,
      title: quizData.title,
      reviewerId,
      questions: quizData.questions.map((q, idx) => ({
        id: `q-${timestamp}-${idx}`,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
      })),
    };

    return { reviewer, flashcards, quiz };
  },
};

