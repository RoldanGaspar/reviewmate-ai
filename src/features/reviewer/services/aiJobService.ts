/**
 * AI Job Service
 * Wraps AI generation with async job management for better control and reliability.
 */

import { aiService } from "./aiService";
import { asyncJobManager } from "./asyncJobManager";
import {
  AsyncJobType,
  JobConfig,
  JobProgressCallback,
  JobCompletionCallback,
  JobResult,
  AiGenerationJobRequest,
  ProcessingState,
} from "./asyncJobTypes";

/**
 * AI Job Service
 * Provides managed AI generation with cancellation, timeout, and retry support.
 */
export const aiJobService = {
  /**
   * Generates a reviewer with async job management.
   * Prevents duplicate requests and provides cancellation support.
   */
  generateReviewer: async (
    request: AiGenerationJobRequest,
    config: Partial<JobConfig> = {}
  ): Promise<JobResult> => {
    const executor = async (
      signal: AbortSignal,
      onProgress: JobProgressCallback
    ) => {
      // Report progress steps
      onProgress({
        jobId: "",
        progress: 20,
        currentStep: "Connecting to AI service...",
        totalSteps: 5,
      });

      const result = await aiService.generateReviewerPackage(
        request.title,
        request.category,
        request.content,
        request.storagePath
      );

      onProgress({
        jobId: "",
        progress: 100,
        currentStep: "Completed",
        totalSteps: 5,
      });

      return result;
    };

    return await asyncJobManager.executeJob(
      "ai-generation",
      request,
      executor,
      config
    );
  },

  /**
   * Gets the current processing state for an AI generation job.
   */
  getProcessingState: (jobId: string): ProcessingState | null => {
    return asyncJobManager.getProcessingState(jobId);
  },

  /**
   * Cancels an active AI generation job.
   */
  cancelGeneration: (jobId: string): boolean => {
    return asyncJobManager.cancelJob(jobId);
  },

  /**
   * Checks if a similar AI generation job is already in progress.
   */
  isDuplicateGeneration: (request: AiGenerationJobRequest): boolean => {
    return asyncJobManager.isDuplicateJob("ai-generation", request);
  },
};
