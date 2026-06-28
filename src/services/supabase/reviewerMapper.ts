import { Reviewer } from "../../types";
import { Database } from "../../types/database.types";

// ─── Database Row Types ─────────────────────────────────────────────────────────

type ReviewerRow = Database["public"]["Tables"]["reviewers"]["Row"];
type ReviewerInsert = Database["public"]["Tables"]["reviewers"]["Insert"];

// ─── Mapper Functions ───────────────────────────────────────────────────────────

export function mapRowToReviewer(row: ReviewerRow): Reviewer {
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

export function mapReviewerToInsertRow(
  reviewer: Reviewer,
  userId: string
): ReviewerInsert {
  return {
    id: reviewer.id,
    user_id: userId,
    title: reviewer.title,
    summary: reviewer.summary,
    key_concepts: reviewer.keyConcepts as any,
    important_terms: reviewer.importantTerms as any,
    note_id: null, // Note ID relationship is not fully mapped in Reviewer type yet
    created_at: reviewer.createdAt.toISOString(),
    updated_at: reviewer.updatedAt.toISOString(),
  };
}

export function mapReviewerToUpdateRow(
  reviewer: Partial<Reviewer>
): Partial<ReviewerRow> {
  const update: Partial<ReviewerRow> = {};

  if (reviewer.title !== undefined) update.title = reviewer.title;
  if (reviewer.summary !== undefined) update.summary = reviewer.summary;
  if (reviewer.keyConcepts !== undefined) update.key_concepts = reviewer.keyConcepts as any;
  if (reviewer.importantTerms !== undefined) update.important_terms = reviewer.importantTerms as any;

  update.updated_at = new Date().toISOString();

  return update;
}
