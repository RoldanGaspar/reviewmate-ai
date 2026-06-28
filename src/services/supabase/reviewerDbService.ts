import { supabase } from "../../lib/supabase";
import { Reviewer } from "../../types";
import {
  mapRowToReviewer,
  mapReviewerToInsertRow,
  mapReviewerToUpdateRow,
} from "./reviewerMapper";

// ─── Reviewer Database Service ──────────────────────────────────────────────────

/**
 * Supabase-backed database service for reviewer CRUD operations.
 * All queries are scoped to the authenticated user via RLS policies.
 */
export const reviewerDbService = {
  /**
   * Fetches all reviewers belonging to the authenticated user.
   * Returns them sorted by most recently created first.
   */
  fetchAll: async (userId: string): Promise<Reviewer[]> => {
    const { data, error } = await supabase
      .from("reviewers")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[reviewerDbService] fetchAll error:", error.message);
      throw new Error(`Failed to fetch reviewers: ${error.message}`);
    }

    return (data ?? []).map(mapRowToReviewer);
  },

  /**
   * Fetches a single reviewer by ID.
   * RLS ensures only the owner can access it.
   */
  fetchById: async (reviewerId: string): Promise<Reviewer | null> => {
    const { data, error } = await supabase
      .from("reviewers")
      .select("*")
      .eq("id", reviewerId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Row not found
        return null;
      }
      console.error("[reviewerDbService] fetchById error:", error.message);
      throw new Error(`Failed to fetch reviewer: ${error.message}`);
    }

    return data ? mapRowToReviewer(data) : null;
  },

  /**
   * Inserts a new reviewer into the database.
   * Returns the created reviewer mapped to the app type.
   */
  create: async (reviewer: Reviewer, userId: string): Promise<Reviewer> => {
    const insertRow = mapReviewerToInsertRow(reviewer, userId);

    const { data, error } = await supabase
      .from("reviewers")
      .insert(insertRow)
      .select()
      .single();

    if (error) {
      console.error("[reviewerDbService] create error:", error.message);
      throw new Error(`Failed to create reviewer: ${error.message}`);
    }

    return mapRowToReviewer(data);
  },

  /**
   * Updates an existing reviewer.
   * Only the fields present in the partial reviewer object are updated.
   * RLS ensures only the owner can update.
   */
  update: async (
    reviewerId: string,
    changes: Partial<Reviewer>
  ): Promise<Reviewer> => {
    const updateRow = mapReviewerToUpdateRow(changes);

    const { data, error } = await supabase
      .from("reviewers")
      .update(updateRow)
      .eq("id", reviewerId)
      .select()
      .single();

    if (error) {
      console.error("[reviewerDbService] update error:", error.message);
      throw new Error(`Failed to update reviewer: ${error.message}`);
    }

    return mapRowToReviewer(data);
  },

  /**
   * Deletes a reviewer by ID.
   * RLS ensures only the owner can delete.
   * Returns true if the deletion was successful.
   */
  delete: async (reviewerId: string): Promise<boolean> => {
    const { error } = await supabase
      .from("reviewers")
      .delete()
      .eq("id", reviewerId);

    if (error) {
      console.error("[reviewerDbService] delete error:", error.message);
      throw new Error(`Failed to delete reviewer: ${error.message}`);
    }

    return true;
  },
};
