import { supabase } from "../../../lib/supabase";
import { Reviewer } from "../../../types";
import { Database } from "../../../types/database.types";

type DbReviewerRow = Database["public"]["Tables"]["reviewers"]["Row"];
type DbReviewerInsert = Database["public"]["Tables"]["reviewers"]["Insert"];
type DbReviewerUpdate = Database["public"]["Tables"]["reviewers"]["Update"];

// ─── Mapper Functions ─────────────────────────────────────────────────────────

/**
 * Maps a Supabase reviewers table row to the client-side Reviewer domain model.
 */
export function mapDbToReviewer(row: DbReviewerRow): Reviewer {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    keyConcepts: row.key_concepts as any,
    importantTerms: row.important_terms as any,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

/**
 * Maps a client-side Reviewer domain model to a Supabase reviewers table insertion row.
 */
export function mapReviewerToDbInsert(
  reviewer: Reviewer,
  userId: string
): DbReviewerInsert {
  const insertData: DbReviewerInsert = {
    user_id: userId,
    title: reviewer.title,
    summary: reviewer.summary,
    key_concepts: reviewer.keyConcepts as any,
    important_terms: reviewer.importantTerms as any,
  };

  if (reviewer.id && !reviewer.id.startsWith("rev-")) {
    insertData.id = reviewer.id;
  }

  return insertData;
}

/**
 * Maps a partial client-side Reviewer update to a Supabase update object.
 */
export function mapReviewerToDbUpdate(
  updates: Partial<Reviewer>
): DbReviewerUpdate {
  const dbUpdates: DbReviewerUpdate = {};

  if (updates.title !== undefined) {
    dbUpdates.title = updates.title;
  }
  if (updates.summary !== undefined) {
    dbUpdates.summary = updates.summary;
  }
  if (updates.keyConcepts !== undefined) {
    dbUpdates.key_concepts = updates.keyConcepts as any;
  }
  if (updates.importantTerms !== undefined) {
    dbUpdates.important_terms = updates.importantTerms as any;
  }

  return dbUpdates;
}

// ─── Database CRUD Service ───────────────────────────────────────────────────

export const reviewerDbService = {
  /**
   * Fetches all reviewers associated with the authenticated user.
   * Explicitly applies `user_id` filtering in addition to Row Level Security policies.
   */
  fetchReviewers: async (userId: string): Promise<Reviewer[]> => {
    const { data, error } = await supabase
      .from("reviewers")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch reviewers: ${error.message}`);
    }

    return (data || []).map(mapDbToReviewer);
  },

  /**
   * Fetches a specific reviewer record by ID.
   */
  fetchReviewerById: async (id: string): Promise<Reviewer | null> => {
    const { data, error } = await supabase
      .from("reviewers")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch reviewer ${id}: ${error.message}`);
    }

    return data ? mapDbToReviewer(data) : null;
  },

  /**
   * Creates a new reviewer record in the database.
   */
  createReviewer: async (
    reviewer: Reviewer,
    userId: string
  ): Promise<Reviewer> => {
    const dbRow = mapReviewerToDbInsert(reviewer, userId);

    const { data, error } = await supabase
      .from("reviewers")
      .insert(dbRow)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to save reviewer: ${error.message}`);
    }

    return mapDbToReviewer(data);
  },

  /**
   * Updates an existing reviewer record in the database.
   */
  updateReviewer: async (
    id: string,
    updates: Partial<Reviewer>
  ): Promise<Reviewer> => {
    const dbUpdates = mapReviewerToDbUpdate(updates);

    const { data, error } = await supabase
      .from("reviewers")
      .update(dbUpdates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to update reviewer ${id}: ${error.message}`);
    }

    return mapDbToReviewer(data);
  },

  /**
   * Deletes a reviewer record from the database.
   */
  deleteReviewer: async (id: string): Promise<void> => {
    const { error } = await supabase.from("reviewers").delete().eq("id", id);

    if (error) {
      throw new Error(`Failed to delete reviewer ${id}: ${error.message}`);
    }
  },
};
