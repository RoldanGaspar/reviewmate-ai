/**
 * Async Job Types and Processing State Architecture
 * Provides a scalable foundation for background processing of heavy operations.
 */

/**
 * Job types for different async operations.
 */
export type AsyncJobType =
  | "ai-generation" // AI reviewer generation
  | "pdf-extraction" // PDF text extraction
  | "ocr-processing" // OCR for scanned PDFs
  | "document-analysis" // Document metadata analysis
  | "batch-processing"; // Batch operations

/**
 * Processing status for async jobs.
 */
export type ProcessingStatus =
  | "queued" // Job is queued, waiting to start
  | "processing" // Job is currently running
  | "completed" // Job completed successfully
  | "failed" // Job failed with error
  | "cancelled"; // Job was cancelled by user

/**
 * Priority levels for job queuing.
 */
export type JobPriority = "low" | "normal" | "high" | "urgent";

/**
 * Async job metadata.
 */
export interface AsyncJobMetadata {
  /** Unique job identifier */
  id: string;
  /** Job type */
  type: AsyncJobType;
  /** Current processing status */
  status: ProcessingStatus;
  /** Job priority */
  priority: JobPriority;
  /** User ID who initiated the job */
  userId: string;
  /** Timestamp when job was created */
  createdAt: string;
  /** Timestamp when job started processing */
  startedAt?: string;
  /** Timestamp when job completed/failed/cancelled */
  completedAt?: string;
  /** Processing duration in milliseconds */
  durationMs?: number;
  /** Error message if job failed */
  error?: string;
  /** Number of retry attempts */
  retryCount: number;
  /** Maximum retry attempts allowed */
  maxRetries: number;
  /** Whether the job is cancellable */
  isCancellable: boolean;
  /** Whether the job was cancelled */
  isCancelled: boolean;
}

/**
 * Progress update for a job.
 */
export interface JobProgress {
  /** Job ID */
  jobId: string;
  /** Current progress percentage (0-100) */
  progress: number;
  /** Current step being processed */
  currentStep: string;
  /** Total number of steps */
  totalSteps: number;
  /** Additional metadata about progress */
  metadata?: Record<string, any>;
}

/**
 * Progress callback type.
 */
export type JobProgressCallback = (progress: JobProgress) => void;

/**
 * Completion callback type.
 */
export type JobCompletionCallback = (
  success: boolean,
  result?: any,
  error?: string
) => void;

/**
 * Cancellation callback type.
 */
export type JobCancellationCallback = () => void;

/**
 * Configuration for async job execution.
 */
export interface JobConfig {
  /** Timeout in milliseconds (0 = no timeout) */
  timeoutMs: number;
  /** Maximum number of retry attempts */
  maxRetries: number;
  /** Retry delay in milliseconds */
  retryDelayMs: number;
  /** Whether job can be cancelled */
  cancellable: boolean;
  /** Progress callback */
  onProgress?: JobProgressCallback;
  /** Completion callback */
  onComplete?: JobCompletionCallback;
  /** Cancellation callback */
  onCancel?: JobCancellationCallback;
}

/**
 * Result of a job execution.
 */
export interface JobResult<T = any> {
  /** Whether the job succeeded */
  success: boolean;
  /** Job result data */
  data?: T;
  /** Error message if failed */
  error?: string;
  /** Whether job was cancelled */
  cancelled: boolean;
  /** Job metadata */
  metadata: AsyncJobMetadata;
}

/**
 * Request for AI generation job.
 */
export interface AiGenerationJobRequest {
  /** Reviewer title */
  title: string;
  /** Category/topic */
  category: string;
  /** Content to process (for text/markdown files) */
  content: string;
  /** Supabase Storage path of the uploaded file (for server-side PDF extraction) */
  storagePath?: string;
}

/**
 * Request for PDF extraction job.
 */
export interface PdfExtractionJobRequest {
  /** Document storage path */
  storagePath: string;
  /** Bucket name */
  bucketName: string;
  /** Document MIME type */
  mimeType: string;
  /** Original file name */
  fileName: string;
}

/**
 * Processing state for UI components.
 */
export interface ProcessingState {
  /** Current status */
  status: ProcessingStatus;
  /** Progress percentage (0-100) */
  progress: number;
  /** Current step description */
  currentStep: string;
  /** Error message if failed */
  error?: string;
  /** Whether operation can be cancelled */
  canCancel: boolean;
  /** Whether operation can be retried */
  canRetry: boolean;
  /** Estimated remaining time in milliseconds */
  estimatedTimeRemaining?: number;
}
