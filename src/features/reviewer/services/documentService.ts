import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";

/**
 * Represents the metadata of a document selected by the user.
 */
export interface SelectedDocument {
  name: string;
  uri: string;
  mimeType: string;
  size: number; // bytes
}

/**
 * Formats a file size in bytes into a human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Returns a friendly label for common MIME types used in study documents.
 */
export function getFileTypeLabel(mimeType: string): string {
  const map: Record<string, string> = {
    "application/pdf": "PDF Document",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word Document",
    "application/msword": "Word Document",
    "text/plain": "Text File",
    "text/markdown": "Markdown File",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PowerPoint",
    "application/vnd.ms-powerpoint": "PowerPoint",
  };
  return map[mimeType] || "Document";
}

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "text/markdown",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Opens the device file picker and returns the selected document metadata.
 * Returns null if the user cancelled or the file was invalid.
 */
export async function pickDocument(): Promise<SelectedDocument | null> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ALLOWED_TYPES,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];

    if (!asset.uri || !asset.name) {
      console.warn("[documentService] Document selected but missing uri or name.");
      return null;
    }

    const size = asset.size ?? 0;

    if (size > MAX_FILE_SIZE) {
      throw new Error(
        `File is too large (${formatFileSize(size)}). Maximum allowed size is ${formatFileSize(MAX_FILE_SIZE)}.`
      );
    }

    return {
      name: asset.name,
      uri: asset.uri,
      mimeType: asset.mimeType || "application/octet-stream",
      size,
    };
  } catch (err: any) {
    console.error("[documentService] Document picker error:", err);
    throw err;
  }
}

/**
 * Extracts text content from the selected document file.
 * Supports real text extraction for .txt and .md files using expo-file-system.
 * Returns placeholder content for unsupported files (PDF, Word, PPT).
 */
export async function extractTextFromDocument(
  doc: SelectedDocument
): Promise<string> {
  const isTextFile =
    doc.name.endsWith(".txt") ||
    doc.name.endsWith(".md") ||
    doc.mimeType === "text/plain" ||
    doc.mimeType === "text/markdown";

  if (isTextFile) {
    try {
      const content = await FileSystem.readAsStringAsync(doc.uri, {
        encoding: "utf8",
      });
      return content;
    } catch (err: any) {
      console.error("[documentService] Failed to read text file:", err);
      throw new Error(`Failed to read text file content: ${err?.message || "unknown error"}`);
    }
  }

  // For unsupported formats (PDF, Word, PPT), we read them as base64 
  // and send them to the Edge Function for server-side extraction.
  try {
    const base64Content = await FileSystem.readAsStringAsync(doc.uri, {
      encoding: "base64",
    });
    
    // Prefix with a special token so the AI service knows this needs server extraction
    return `[NEEDS_SERVER_EXTRACTION]\n${doc.mimeType}\n${base64Content}`;
  } catch (err: any) {
    console.error("[documentService] Failed to read binary file:", err);
    throw new Error(`Failed to read file for extraction: ${err?.message || "unknown error"}`);
  }
}
