/**
 * Types and interfaces for document text extraction architecture.
 * Supports multiple file types and extraction strategies.
 */

/**
 * Extraction status states for tracking document processing.
 */
export type ExtractionStatus =
  | "pending" // Extraction queued, not started
  | "extracting" // Extraction in progress
  | "extracted" // Extraction completed successfully
  | "failed"; // Extraction failed

/**
 * Extraction strategy for different document types.
 */
export type ExtractionStrategy =
  | "text-file" // Direct text file reading (.txt, .md)
  | "pdf-text" // Text-based PDF extraction
  | "pdf-scanned" // Scanned/image PDF (requires OCR)
  | "word" // Word document extraction
  | "powerpoint" // PowerPoint extraction
  | "placeholder"; // Unsupported/placeholder extraction

/**
 * Result of a document extraction operation.
 */
export interface ExtractionResult {
  /** The extracted text content */
  text: string;
  /** The extraction strategy used */
  strategy: ExtractionStrategy;
  /** Whether the extraction is a placeholder (not real extraction) */
  isPlaceholder: boolean;
  /** Length of extracted text */
  textLength: number;
  /** Metadata about the extraction */
  metadata: ExtractionMetadata;
}

/**
 * Metadata about the extraction process.
 */
export interface ExtractionMetadata {
  /** Document file name */
  fileName: string;
  /** Document MIME type */
  mimeType: string;
  /** Document size in bytes */
  fileSize: number;
  /** Timestamp when extraction started */
  startedAt: string;
  /** Timestamp when extraction completed */
  completedAt: string;
  /** Duration of extraction in milliseconds */
  durationMs: number;
  /** Whether OCR was used (for future implementation) */
  usedOcr: boolean;
  /** Error message if extraction failed */
  error?: string;
}

/**
 * Configuration for extraction operations.
 */
export interface ExtractionConfig {
  /** Whether to use server-side extraction (Edge Function) */
  useServerSide: boolean;
  /** Maximum file size for client-side extraction (bytes) */
  maxClientSideSize: number;
  /** Timeout for extraction operations (milliseconds) */
  timeoutMs: number;
}

/**
 * Request for server-side extraction via Edge Function.
 */
export interface ServerSideExtractionRequest {
  /** Document storage path in Supabase Storage */
  storagePath: string;
  /** Document bucket name */
  bucketName: string;
  /** Document MIME type */
  mimeType: string;
  /** Original file name */
  fileName: string;
  /** User ID for authentication */
  userId: string;
}

/**
 * Response from server-side extraction Edge Function.
 */
export interface ServerSideExtractionResponse {
  /** Extracted text content */
  text: string;
  /** Extraction strategy used */
  strategy: ExtractionStrategy;
  /** Whether OCR was used */
  usedOcr: boolean;
  /** Length of extracted text */
  textLength: number;
  /** Error message if extraction failed */
  error?: string;
}

/**
 * Document analysis result for determining extraction strategy.
 */
export interface DocumentAnalysis {
  /** Detected file type */
  fileType: "pdf" | "word" | "powerpoint" | "text" | "unknown";
  /** Whether the document is text-based (vs scanned/image) */
  isTextBased: boolean;
  /** Recommended extraction strategy */
  recommendedStrategy: ExtractionStrategy;
  /** Confidence level of the analysis (0-1) */
  confidence: number;
  /** Analysis metadata */
  metadata: {
    /** Whether the file has text layer (for PDF) */
    hasTextLayer?: boolean;
    /** Estimated number of pages */
    estimatedPages?: number;
    /** Whether the file is password protected */
    isPasswordProtected?: boolean;
  };
}
