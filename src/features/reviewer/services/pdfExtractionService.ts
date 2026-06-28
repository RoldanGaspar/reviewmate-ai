/**
 * PDF Extraction Service
 * Handles PDF text extraction with strategy detection.
 * Supports text-based PDF extraction and prepares for future OCR/scanned PDF support.
 */

import { SelectedDocument } from "./documentService";
import {
  ExtractionResult,
  ExtractionStrategy,
  ExtractionStatus,
  DocumentAnalysis,
  ExtractionConfig,
  ServerSideExtractionRequest,
  ServerSideExtractionResponse,
} from "./extractionTypes";

/**
 * Default configuration for extraction operations.
 */
const DEFAULT_CONFIG: ExtractionConfig = {
  useServerSide: false, // Currently disabled until Edge Function is implemented
  maxClientSideSize: 5 * 1024 * 1024, // 5 MB for client-side
  timeoutMs: 30000, // 30 seconds
};

/**
 * PDF Extraction Service
 */
export const pdfExtractionService = {
  /**
   * Analyzes a document to determine the best extraction strategy.
   * For now, this is a placeholder that will be enhanced with actual PDF analysis.
   */
  analyzeDocument: async (
    doc: SelectedDocument
  ): Promise<DocumentAnalysis> => {
    const fileType = determineFileType(doc.mimeType, doc.name);
    
    // Placeholder analysis - will be enhanced with actual PDF inspection
    const isTextBased = fileType === "text" || fileType === "pdf";
    const recommendedStrategy = determineStrategy(fileType, isTextBased);
    
    return {
      fileType,
      isTextBased,
      recommendedStrategy,
      confidence: 0.8, // Placeholder confidence
      metadata: {
        hasTextLayer: fileType === "pdf" ? true : undefined,
        estimatedPages: undefined,
        isPasswordProtected: false,
      },
    };
  },

  /**
   * Extracts text from a PDF document.
   * For now, returns a placeholder since real PDF extraction is not implemented yet.
   */
  extractTextFromPdf: async (
    doc: SelectedDocument,
    config: Partial<ExtractionConfig> = {}
  ): Promise<ExtractionResult> => {
    const fullConfig = { ...DEFAULT_CONFIG, ...config };
    const startedAt = new Date().toISOString();
    
    try {
      // Placeholder: Return placeholder extraction for PDFs
      // In the future, this will:
      // 1. Check if PDF is text-based or scanned
      // 2. For text-based: Extract text using a PDF library
      // 3. For scanned: Call Edge Function for OCR extraction
      
      const text = `[PDF Document Preview]\nFile: ${doc.name}\nType: PDF Document\nSize: ${(doc.size / 1024).toFixed(1)} KB\n\nReal PDF text extraction is not available yet. This will be implemented in a future update using server-side processing.\n\nCurrent status: Text-based PDF extraction coming soon.\nScanned PDF OCR support will be added later.`;
      
      const completedAt = new Date().toISOString();
      const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
      
      return {
        text,
        strategy: "pdf-text",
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
    } catch (error: any) {
      const completedAt = new Date().toISOString();
      const durationMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
      
      return {
        text: "",
        strategy: "pdf-text",
        isPlaceholder: true,
        textLength: 0,
        metadata: {
          fileName: doc.name,
          mimeType: doc.mimeType,
          fileSize: doc.size,
          startedAt,
          completedAt,
          durationMs,
          usedOcr: false,
          error: error?.message || "Unknown error",
        },
      };
    }
  },

  /**
   * Calls the Edge Function for server-side PDF extraction.
   * Placeholder for future implementation.
   */
  extractTextServerSide: async (
    request: ServerSideExtractionRequest
  ): Promise<ServerSideExtractionResponse> => {
    // Placeholder: Will call Supabase Edge Function "extract-pdf-text"
    // The Edge Function will:
    // 1. Download the PDF from Supabase Storage
    // 2. Analyze if it's text-based or scanned
    // 3. Extract text using appropriate method
    // 4. Return the extracted text
    
    console.log("[pdfExtractionService] Server-side extraction requested:", request);
    
    return {
      text: "",
      strategy: "pdf-text",
      usedOcr: false,
      textLength: 0,
      error: "Server-side extraction not implemented yet",
    };
  },

  /**
   * Determines if a PDF is text-based or scanned.
   * Placeholder for future implementation.
   */
  isPdfTextBased: async (doc: SelectedDocument): Promise<boolean> => {
    // Placeholder: Will inspect PDF structure to determine if it has a text layer
    // For now, assume all PDFs are text-based (optimistic)
    return true;
  },
};

/**
 * Helper: Determines file type from MIME type and filename.
 */
function determineFileType(mimeType: string, fileName: string): "pdf" | "word" | "powerpoint" | "text" | "unknown" {
  if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
    return "pdf";
  }
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword" ||
    fileName.endsWith(".docx") ||
    fileName.endsWith(".doc")
  ) {
    return "word";
  }
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    mimeType === "application/vnd.ms-powerpoint" ||
    fileName.endsWith(".pptx") ||
    fileName.endsWith(".ppt")
  ) {
    return "powerpoint";
  }
  if (
    mimeType === "text/plain" ||
    mimeType === "text/markdown" ||
    fileName.endsWith(".txt") ||
    fileName.endsWith(".md")
  ) {
    return "text";
  }
  return "unknown";
}

/**
 * Helper: Determines extraction strategy based on file type and analysis.
 */
function determineStrategy(
  fileType: "pdf" | "word" | "powerpoint" | "text" | "unknown",
  isTextBased: boolean
): ExtractionStrategy {
  switch (fileType) {
    case "text":
      return "text-file";
    case "pdf":
      return isTextBased ? "pdf-text" : "pdf-scanned";
    case "word":
      return "word";
    case "powerpoint":
      return "powerpoint";
    default:
      return "placeholder";
  }
}
