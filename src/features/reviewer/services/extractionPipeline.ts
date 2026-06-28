/**
 * Extraction Pipeline Service
 * Orchestrates document text extraction with strategy detection and status tracking.
 */

import * as FileSystem from "expo-file-system";
import { SelectedDocument } from "./documentService";
import { pdfExtractionService } from "./pdfExtractionService";
import {
  ExtractionResult,
  ExtractionStatus,
  ExtractionStrategy,
  DocumentAnalysis,
} from "./extractionTypes";

/**
 * Extraction pipeline state for tracking progress.
 */
export interface ExtractionPipelineState {
  /** Current extraction status */
  status: ExtractionStatus;
  /** Extraction strategy being used */
  strategy: ExtractionStrategy;
  /** Progress percentage (0-100) */
  progress: number;
  /** Error message if extraction failed */
  error?: string;
  /** Extraction result if completed */
  result?: ExtractionResult;
}

/**
 * Progress callback for extraction operations.
 */
export type ExtractionProgressCallback = (state: ExtractionPipelineState) => void;

/**
 * Extraction Pipeline Service
 * Orchestrates the complete extraction process from document selection to text extraction.
 */
export const extractionPipeline = {
  /**
   * Extracts text from a document using the appropriate strategy.
   * This is the main entry point for document extraction.
   * 
   * @param doc - The selected document
   * @param onProgress - Optional progress callback
   * @returns The extraction result
   */
  extractText: async (
    doc: SelectedDocument,
    onProgress?: ExtractionProgressCallback
  ): Promise<ExtractionResult> => {
    // Step 1: Analyze document to determine strategy
    onProgress?.({
      status: "extracting",
      strategy: "placeholder",
      progress: 10,
    });

    const analysis = await pdfExtractionService.analyzeDocument(doc);
    
    onProgress?.({
      status: "extracting",
      strategy: analysis.recommendedStrategy,
      progress: 30,
    });

    // Step 2: Extract text based on strategy
    let result: ExtractionResult;

    switch (analysis.recommendedStrategy) {
      case "text-file":
        result = await extractionPipeline.extractTextFile(doc);
        break;
      case "pdf-text":
      case "pdf-scanned":
        result = await pdfExtractionService.extractTextFromPdf(doc);
        break;
      case "word":
      case "powerpoint":
        result = await extractionPipeline.extractPlaceholder(doc, analysis.recommendedStrategy);
        break;
      default:
        result = await extractionPipeline.extractPlaceholder(doc, "placeholder");
    }

    onProgress?.({
      status: "extracted",
      strategy: result.strategy,
      progress: 100,
      result,
    });

    return result;
  },

  /**
   * Extracts text from a text file (.txt, .md).
   * This is the existing implementation from documentService.
   */
  extractTextFile: async (doc: SelectedDocument): Promise<ExtractionResult> => {
    const startedAt = new Date().toISOString();
    
    try {
      const content = await FileSystem.readAsStringAsync(doc.uri, {
        encoding: "utf8",
      });
      
      const completedAt = new Date().toISOString();
      const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
      
      return {
        text: content,
        strategy: "text-file",
        isPlaceholder: false,
        textLength: content.length,
        metadata: {
          fileName: doc.name,
          mimeType: doc.mimeType,
          fileSize: doc.size,
          startedAt,
          completedAt,
          durationMs,
          usedOcr: false,
        },
      };
    } catch (error: any) {
      const completedAt = new Date().toISOString();
      const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
      
      return {
        text: "",
        strategy: "text-file",
        isPlaceholder: false,
        textLength: 0,
        metadata: {
          fileName: doc.name,
          mimeType: doc.mimeType,
          fileSize: doc.size,
          startedAt,
          completedAt,
          durationMs,
          usedOcr: false,
          error: error?.message || "Failed to read text file",
        },
      };
    }
  },

  /**
   * Returns a placeholder extraction for unsupported file types.
   * This maintains backward compatibility with the existing placeholder system.
   */
  extractPlaceholder: async (
    doc: SelectedDocument,
    strategy: ExtractionStrategy
  ): Promise<ExtractionResult> => {
    const startedAt = new Date().toISOString();
    
    const strategyLabels: Record<ExtractionStrategy, string> = {
      "text-file": "Text File",
      "pdf-text": "PDF Document (Text-based)",
      "pdf-scanned": "PDF Document (Scanned/Image)",
      "word": "Word Document",
      "powerpoint": "PowerPoint Presentation",
      "placeholder": "Document",
    };
    
    const text = `[Document Upload Preview]\nFile: ${doc.name}\nType: ${strategyLabels[strategy]}\nSize: ${(doc.size / 1024).toFixed(1)} KB\n\nReal text extraction from this file type is not available yet. This will be implemented in a future update.`;
    
    const completedAt = new Date().toISOString();
    const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
    
    return {
      text,
      strategy,
      isPlaceholder: true,
      textLength: text.length,
      metadata: {
        fileName: doc.name,
        mimeType: doc.mimeType,
        fileSize: doc.size,
        startedAt,
        completedAt,
        durationMs,
        usedOcr: false,
      },
    };
  },

  /**
   * Determines if a file type supports real extraction (vs placeholder).
   */
  supportsRealExtraction: (doc: SelectedDocument): boolean => {
    const isTextFile =
      doc.name.endsWith(".txt") ||
      doc.name.endsWith(".md") ||
      doc.mimeType === "text/plain" ||
      doc.mimeType === "text/markdown";
    
    // For now, only text files support real extraction
    // PDF extraction will be added in a future phase
    return isTextFile;
  },

  /**
   * Gets the extraction status label for UI display.
   */
  getStatusLabel: (status: ExtractionStatus): string => {
    const labels: Record<ExtractionStatus, string> = {
      pending: "Pending",
      extracting: "Extracting...",
      extracted: "Extracted",
      failed: "Failed",
    };
    return labels[status];
  },

  /**
   * Gets the extraction strategy label for UI display.
   */
  getStrategyLabel: (strategy: ExtractionStrategy): string => {
    const labels: Record<ExtractionStrategy, string> = {
      "text-file": "Text File",
      "pdf-text": "PDF (Text-based)",
      "pdf-scanned": "PDF (Scanned)",
      "word": "Word Document",
      "powerpoint": "PowerPoint",
      "placeholder": "Unsupported",
    };
    return labels[strategy];
  },
};
