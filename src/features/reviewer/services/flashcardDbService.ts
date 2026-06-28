import { supabase } from "../../../lib/supabase";
import { Flashcard } from "../../../types";
import { Database } from "../../../types/database.types";

type DbFlashcardRow = Database["public"]["Tables"]["flashcards"]["Row"];
type DbFlashcardInsert = Database["public"]["Tables"]["flashcards"]["Insert"];

// ─── Mapper Functions ─────────────────────────────────────────────────────────

/**
 * Maps a Supabase flashcards table row to the client-side Flashcard domain model.
 */
export function mapDbToFlashcard(row: DbFlashcardRow): Flashcard {
  return {
    id: row.id,
    reviewerId: row.reviewer_id,
    question: row.question,
    answer: row.answer,
  };
}

/**
 * Maps a client-side Flashcard domain model to a Supabase flashcards table insertion row.
 */
export function mapFlashcardToDbInsert(
  flashcard: Flashcard,
  userId: string,
  reviewerId: string
): DbFlashcardInsert {
  const insertData: DbFlashcardInsert = {
    user_id: userId,
    reviewer_id: reviewerId,
    question: flashcard.question,
    answer: flashcard.answer,
  };

  if (flashcard.id && !flashcard.id.startsWith("card-")) {
    insertData.id = flashcard.id;
  }

  return insertData;
}

// ─── Service Methods ─────────────────────────────────────────────────────────

export const flashcardDbService = {
  /**
   * Fetches all flashcards for a specific reviewer.
   */
  getFlashcardsByReviewer: async (reviewerId: string): Promise<Flashcard[]> => {
    const { data, error } = await supabase
      .from("flashcards")
      .select("*")
      .eq("reviewer_id", reviewerId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch flashcards: ${error.message}`);
    }

    return data ? data.map(mapDbToFlashcard) : [];
  },

  /**
   * Batch creates multiple flashcards for a reviewer.
   */
  createFlashcards: async (
    flashcards: Flashcard[],
    userId: string,
    reviewerId: string
  ): Promise<Flashcard[]> => {
    if (!flashcards.length) return [];

    const dbRows = flashcards.map((card) =>
      mapFlashcardToDbInsert(card, userId, reviewerId)
    );

    const { data, error } = await supabase
      .from("flashcards")
      .insert(dbRows)
      .select("*");

    if (error) {
      throw new Error(`Failed to save flashcards: ${error.message}`);
    }

    return data ? data.map(mapDbToFlashcard) : [];
  },
};
