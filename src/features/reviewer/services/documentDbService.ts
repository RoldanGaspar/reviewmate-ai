import { supabase } from "../../../lib/supabase";
import {
  StoredDocumentMetadata,
} from "./documentStorageService";

/**
 * Database row type for documents table.
 */
type DbDocumentRow = {
  id: string;
  user_id: string;
  file_name: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  bucket_name: string;
  storage_path: string;
  extracted_text_length: number | null;
  is_placeholder_extraction: boolean;
  linked_reviewer_id: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * Database insert type for documents table.
 */
type DbDocumentInsert = Omit<DbDocumentRow, "id" | "created_at" | "updated_at">;

/**
 * Database update type for documents table.
 */
type DbDocumentUpdate = Partial<Omit<DbDocumentRow, "id" | "user_id" | "created_at">>;

/**
 * Maps StoredDocumentMetadata to a database insert row.
 */
function mapDocumentToDbInsert(
  metadata: StoredDocumentMetadata
): DbDocumentInsert {
  return {
    user_id: metadata.userId,
    file_name: metadata.fileName,
    original_name: metadata.originalName,
    mime_type: metadata.mimeType,
    file_size: metadata.size,
    storage_path: metadata.storagePath,
    bucket_name: metadata.bucketName,
    extracted_text_length: metadata.extractedTextLength || null,
    is_placeholder_extraction: metadata.isPlaceholderExtraction || false,
    linked_reviewer_id: null,
  };
}

/**
 * Maps a database row to StoredDocumentMetadata.
 */
function mapDbToDocument(row: DbDocumentRow): StoredDocumentMetadata {
  return {
    id: row.id,
    userId: row.user_id,
    fileName: row.file_name,
    originalName: row.original_name,
    mimeType: row.mime_type,
    size: row.file_size,
    storagePath: row.storage_path,
    bucketName: row.bucket_name,
    publicUrl: null, // Signed URLs need to be generated on-demand
    createdAt: row.created_at,
    extractedTextLength: row.extracted_text_length || undefined,
    isPlaceholderExtraction: row.is_placeholder_extraction,
  };
}

/**
 * Document database service for saving and retrieving document metadata.
 */
export const documentDbService = {
  /**
   * Saves document metadata to the database.
   */
  saveDocumentMetadata: async (
    metadata: StoredDocumentMetadata
  ): Promise<StoredDocumentMetadata> => {
    console.log(
      "[documentDbService] Saving document metadata",
      metadata.storagePath
    );
    
    const dbRow = mapDocumentToDbInsert(metadata);
    const { data, error } = await (supabase as any)
      .from("documents")
      .insert(dbRow)
      .select("*")
      .single();
    
    if (error) {
      console.error("[documentDbService] Failed to save document metadata:", error);
      throw new Error(`Failed to save document metadata: ${error.message}`);
    }
    
    return mapDbToDocument(data as DbDocumentRow);
  },

  /**
   * Fetches all documents for a user.
   */
  fetchUserDocuments: async (userId: string): Promise<StoredDocumentMetadata[]> => {
    console.log("[documentDbService] Fetching documents for user", userId);
    
    const { data, error } = await (supabase as any)
      .from("documents")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("[documentDbService] Failed to fetch documents:", error);
      throw new Error(`Failed to fetch documents: ${error.message}`);
    }
    
    return (data || []).map((row: DbDocumentRow) => mapDbToDocument(row));
  },

  /**
   * Deletes document metadata from the database by storage path.
   */
  deleteDocumentMetadata: async (storagePath: string): Promise<void> => {
    console.log("[documentDbService] Deleting document metadata", storagePath);
    
    const { error } = await (supabase as any)
      .from("documents")
      .delete()
      .eq("storage_path", storagePath);
    
    if (error) {
      console.error("[documentDbService] Failed to delete document metadata:", error);
      throw new Error(`Failed to delete document metadata: ${error.message}`);
    }
  },

  /**
   * Deletes document metadata from the database by ID.
   */
  deleteDocumentMetadataById: async (documentId: string): Promise<void> => {
    console.log("[documentDbService] Deleting document metadata by ID", documentId);
    
    const { error } = await (supabase as any)
      .from("documents")
      .delete()
      .eq("id", documentId);
    
    if (error) {
      console.error("[documentDbService] Failed to delete document metadata:", error);
      throw new Error(`Failed to delete document metadata: ${error.message}`);
    }
  },

  /**
   * Links a document to a reviewer by updating the linked_reviewer_id field.
   */
  linkDocumentToReviewer: async (
    documentId: string,
    reviewerId: string
  ): Promise<void> => {
    console.log(
      "[documentDbService] Linking document",
      documentId,
      "to reviewer",
      reviewerId
    );
    
    const { error } = await (supabase as any)
      .from("documents")
      .update({ linked_reviewer_id: reviewerId })
      .eq("id", documentId);
    
    if (error) {
      console.error("[documentDbService] Failed to link document to reviewer:", error);
      throw new Error(`Failed to link document to reviewer: ${error.message}`);
    }
  },
};
