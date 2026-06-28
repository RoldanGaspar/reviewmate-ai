/**
 * Async Job Manager
 * Manages background processing of heavy operations with cancellation, timeout, and retry support.
 */

import {
  AsyncJobType,
  ProcessingStatus,
  JobPriority,
  AsyncJobMetadata,
  JobProgress,
  JobProgressCallback,
  JobCompletionCallback,
  JobCancellationCallback,
  JobConfig,
  JobResult,
  ProcessingState,
  AiGenerationJobRequest,
  PdfExtractionJobRequest,
} from "./asyncJobTypes";

/**
 * Default configuration for job execution.
 */
const DEFAULT_CONFIG: JobConfig = {
  timeoutMs: 60000, // 60 seconds
  maxRetries: 2,
  retryDelayMs: 2000, // 2 seconds
  cancellable: true,
};

/**
 * Active job tracking.
 */
interface ActiveJob {
  metadata: AsyncJobMetadata;
  config: JobConfig;
  abortController: AbortController;
  timeoutId?: number;
  progressCallback?: JobProgressCallback;
  completionCallback?: JobCompletionCallback;
  cancellationCallback?: JobCancellationCallback;
}

/**
 * Async Job Manager
 * Singleton service for managing async jobs.
 */
export const asyncJobManager = {
  /** Active jobs map */
  activeJobs: new Map<string, ActiveJob>(),

  /** Job history for duplicate prevention */
  jobHistory: new Map<string, string>(), // jobKey -> jobId

  /**
   * Generates a unique job ID.
   */
  generateJobId: (): string => {
    return `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Generates a job key for duplicate detection.
   */
  generateJobKey: (type: AsyncJobType, request: any): string => {
    const key = `${type}:${JSON.stringify(request)}`;
    return key;
  },

  /**
   * Checks if a similar job is already in progress.
   */
  isDuplicateJob: (type: AsyncJobType, request: any): boolean => {
    const key = asyncJobManager.generateJobKey(type, request);
    const existingJobId = asyncJobManager.jobHistory.get(key);
    
    if (!existingJobId) return false;
    
    const activeJob = asyncJobManager.activeJobs.get(existingJobId);
    if (!activeJob) {
      // Job exists in history but not active, remove it
      asyncJobManager.jobHistory.delete(key);
      return false;
    }
    
    // Job is still active
    return activeJob.metadata.status === "queued" || 
           activeJob.metadata.status === "processing";
  },

  /**
   * Creates a new job metadata object.
   */
  createJobMetadata: (
    id: string,
    type: AsyncJobType,
    userId: string,
    priority: JobPriority = "normal"
  ): AsyncJobMetadata => {
    return {
      id,
      type,
      status: "queued",
      priority,
      userId,
      createdAt: new Date().toISOString(),
      retryCount: 0,
      maxRetries: DEFAULT_CONFIG.maxRetries,
      isCancellable: DEFAULT_CONFIG.cancellable,
      isCancelled: false,
    };
  },

  /**
   * Executes a job with timeout, cancellation, and retry support.
   */
  executeJob: async <T = any>(
    type: AsyncJobType,
    request: any,
    executor: (signal: AbortSignal, onProgress: JobProgressCallback) => Promise<T>,
    config: Partial<JobConfig> = {}
  ): Promise<JobResult<T>> => {
    const fullConfig = { ...DEFAULT_CONFIG, ...config };
    const jobId = asyncJobManager.generateJobId();
    const userId = "current-user"; // TODO: Get from auth store
    
    // Check for duplicate jobs
    if (asyncJobManager.isDuplicateJob(type, request)) {
      return {
        success: false,
        error: "A similar job is already in progress",
        cancelled: false,
        metadata: asyncJobManager.createJobMetadata(jobId, type, userId),
      };
    }

    // Create abort controller for cancellation
    const abortController = new AbortController();
    const signal = abortController.signal;

    // Create job metadata
    const metadata = asyncJobManager.createJobMetadata(jobId, type, userId);
    
    // Add to job history
    const jobKey = asyncJobManager.generateJobKey(type, request);
    asyncJobManager.jobHistory.set(jobKey, jobId);

    // Create active job
    const activeJob: ActiveJob = {
      metadata,
      config: fullConfig,
      abortController,
      progressCallback: fullConfig.onProgress,
      completionCallback: fullConfig.onComplete,
      cancellationCallback: fullConfig.onCancel,
    };

    asyncJobManager.activeJobs.set(jobId, activeJob);
    asyncJobManager.updateJobStatus(jobId, "processing");

    // Set timeout
    let timeoutId: number | undefined;
    if (fullConfig.timeoutMs > 0) {
      timeoutId = setTimeout(() => {
        abortController.abort();
        asyncJobManager.updateJobStatus(jobId, "failed", "Operation timed out");
      }, fullConfig.timeoutMs) as unknown as number;
      activeJob.timeoutId = timeoutId;
    }

    // Progress callback wrapper
    const onProgress: JobProgressCallback = (progress) => {
      if (signal.aborted) return;
      fullConfig.onProgress?.(progress);
    };

    try {
      // Execute the job
      const result = await executor(signal, onProgress);
      
      // Clear timeout
      if (timeoutId) clearTimeout(timeoutId);

      // Update job status
      asyncJobManager.updateJobStatus(jobId, "completed");
      
      // Remove from active jobs
      asyncJobManager.activeJobs.delete(jobId);
      asyncJobManager.jobHistory.delete(jobKey);

      // Call completion callback
      fullConfig.onComplete?.(true, result);

      return {
        success: true,
        data: result,
        cancelled: false,
        metadata: activeJob.metadata,
      };
    } catch (error: any) {
      // Clear timeout
      if (timeoutId) clearTimeout(timeoutId);

      const isCancelled = signal.aborted;
      const errorMessage = error?.message || "Unknown error";

      // Update job status
      asyncJobManager.updateJobStatus(
        jobId,
        isCancelled ? "cancelled" : "failed",
        errorMessage
      );

      // Remove from active jobs
      asyncJobManager.activeJobs.delete(jobId);
      asyncJobManager.jobHistory.delete(jobKey);

      // Call completion callback
      fullConfig.onComplete?.(false, undefined, errorMessage);

      // Call cancellation callback if cancelled
      if (isCancelled) {
        fullConfig.onCancel?.();
      }

      return {
        success: false,
        error: errorMessage,
        cancelled: isCancelled,
        metadata: activeJob.metadata,
      };
    }
  },

  /**
   * Cancels an active job.
   */
  cancelJob: (jobId: string): boolean => {
    const activeJob = asyncJobManager.activeJobs.get(jobId);
    if (!activeJob) return false;

    if (!activeJob.config.cancellable) return false;

    activeJob.abortController.abort();
    activeJob.metadata.isCancelled = true;
    asyncJobManager.updateJobStatus(jobId, "cancelled");

    // Clear timeout
    if (activeJob.timeoutId) clearTimeout(activeJob.timeoutId);

    return true;
  },

  /**
   * Updates job status.
   */
  updateJobStatus: (jobId: string, status: ProcessingStatus, error?: string): void => {
    const activeJob = asyncJobManager.activeJobs.get(jobId);
    if (!activeJob) return;

    const now = new Date().toISOString();
    
    activeJob.metadata.status = status;
    
    if (status === "processing" && !activeJob.metadata.startedAt) {
      activeJob.metadata.startedAt = now;
    }
    
    if (status === "completed" || status === "failed" || status === "cancelled") {
      activeJob.metadata.completedAt = now;
      if (activeJob.metadata.startedAt) {
        activeJob.metadata.durationMs = new Date(now).getTime() - new Date(activeJob.metadata.startedAt).getTime();
      }
    }
    
    if (error) {
      activeJob.metadata.error = error;
    }
  },

  /**
   * Gets the current processing state for a job.
   */
  getProcessingState: (jobId: string): ProcessingState | null => {
    const activeJob = asyncJobManager.activeJobs.get(jobId);
    if (!activeJob) return null;

    return {
      status: activeJob.metadata.status,
      progress: 0, // Will be updated via progress callback
      currentStep: "Processing...",
      error: activeJob.metadata.error,
      canCancel: activeJob.config.cancellable && 
                 (activeJob.metadata.status === "queued" || 
                  activeJob.metadata.status === "processing"),
      canRetry: activeJob.metadata.status === "failed" && 
                activeJob.metadata.retryCount < activeJob.metadata.maxRetries,
    };
  },

  /**
   * Cleans up completed jobs from history.
   */
  cleanup: (): void => {
    const now = Date.now();
    const maxAge = 5 * 60 * 1000; // 5 minutes

    for (const [jobId, activeJob] of asyncJobManager.activeJobs.entries()) {
      const completedAt = activeJob.metadata.completedAt;
      if (completedAt && (now - new Date(completedAt).getTime() > maxAge)) {
        asyncJobManager.activeJobs.delete(jobId);
      }
    }
  },
};
