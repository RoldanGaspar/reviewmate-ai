import { supabase } from "../../../lib/supabase";
import { Quiz } from "../../../types";
import { Database } from "../../../types/database.types";

type DbQuizRow = Database["public"]["Tables"]["quizzes"]["Row"];
type DbQuizInsert = Database["public"]["Tables"]["quizzes"]["Insert"];

type DbQuizQuestionRow = Database["public"]["Tables"]["quiz_questions"]["Row"];
type DbQuizQuestionInsert = Database["public"]["Tables"]["quiz_questions"]["Insert"];

// ─── Mapper Functions ─────────────────────────────────────────────────────────

export function mapDbToQuiz(quizRow: DbQuizRow, questionRows: DbQuizQuestionRow[]): Quiz {
  return {
    id: quizRow.id,
    reviewerId: quizRow.reviewer_id,
    title: quizRow.title,
    questions: questionRows.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options as string[],
      correctAnswer: q.correct_answer,
    })),
  };
}

export function mapQuizToDbInsert(
  quiz: Quiz,
  userId: string,
  reviewerId: string
): DbQuizInsert {
  const insertData: DbQuizInsert = {
    user_id: userId,
    reviewer_id: reviewerId,
    title: quiz.title,
  };

  if (quiz.id && !quiz.id.startsWith("quiz-")) {
    insertData.id = quiz.id;
  }

  return insertData;
}

export function mapQuizQuestionToDbInsert(
  question: Quiz["questions"][0],
  quizId: string
): DbQuizQuestionInsert {
  const insertData: DbQuizQuestionInsert = {
    quiz_id: quizId,
    question: question.question,
    options: question.options as any,
    correct_answer: question.correctAnswer,
  };

  if (question.id && !question.id.startsWith("q-")) {
    insertData.id = question.id;
  }

  return insertData;
}

// ─── Service Methods ─────────────────────────────────────────────────────────

export const quizDbService = {
  /**
   * Fetches the quiz and its questions for a specific reviewer.
   */
  getQuizByReviewer: async (reviewerId: string): Promise<Quiz | null> => {
    // 1. Fetch quiz
    const { data: quizData, error: quizError } = await supabase
      .from("quizzes")
      .select("*")
      .eq("reviewer_id", reviewerId)
      .single();

    if (quizError && quizError.code !== "PGRST116") {
      throw new Error(`Failed to fetch quiz: ${quizError.message}`);
    }

    if (!quizData) return null;

    // 2. Fetch quiz questions
    const { data: questionsData, error: questionsError } = await supabase
      .from("quiz_questions")
      .select("*")
      .eq("quiz_id", quizData.id)
      .order("created_at", { ascending: true });

    if (questionsError) {
      throw new Error(`Failed to fetch quiz questions: ${questionsError.message}`);
    }

    return mapDbToQuiz(quizData, questionsData || []);
  },

  /**
   * Creates a quiz and its associated questions.
   */
  createQuiz: async (
    quiz: Quiz,
    userId: string,
    reviewerId: string
  ): Promise<Quiz> => {
    // 1. Insert quiz
    const quizDbRow = mapQuizToDbInsert(quiz, userId, reviewerId);
    const { data: savedQuiz, error: quizError } = await supabase
      .from("quizzes")
      .insert(quizDbRow)
      .select("*")
      .single();

    if (quizError) {
      throw new Error(`Failed to save quiz: ${quizError.message}`);
    }

    // 2. Insert questions
    if (!quiz.questions.length) {
      return mapDbToQuiz(savedQuiz, []);
    }

    const questionDbRows = quiz.questions.map((q) =>
      mapQuizQuestionToDbInsert(q, savedQuiz.id)
    );

    const { data: savedQuestions, error: questionsError } = await supabase
      .from("quiz_questions")
      .insert(questionDbRows)
      .select("*");

    if (questionsError) {
      // Note: Ideally this should be inside a transaction. In Supabase, if questions fail,
      // the quiz might still exist. For MVP, we throw and surface it.
      throw new Error(`Failed to save quiz questions: ${questionsError.message}`);
    }

    return mapDbToQuiz(savedQuiz, savedQuestions || []);
  },
};
