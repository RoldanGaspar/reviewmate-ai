import React from "react";
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { Card } from "../../../components/Card";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import {
  SelectedDocument,
  formatFileSize,
  getFileTypeLabel,
} from "../services/documentService";

interface DocumentPreviewCardProps {
  document: SelectedDocument;
  onRemove: () => void;
  extractedLength?: number;
  isPlaceholder?: boolean;
  isExtracting?: boolean;
  extractionError?: string | null;
  uploadStatus?: "local-only" | "uploading" | "uploaded" | "upload-failed";
  uploadError?: string | null;
}

const FILE_ICON_MAP: Record<string, string> = {
  "application/pdf": "📕",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📘",
  "application/msword": "📘",
  "text/plain": "📄",
  "text/markdown": "📝",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "📙",
  "application/vnd.ms-powerpoint": "📙",
};

export function DocumentPreviewCard({
  document,
  onRemove,
  extractedLength = 0,
  isPlaceholder = false,
  isExtracting = false,
  extractionError = null,
  uploadStatus = "local-only",
  uploadError = null,
}: DocumentPreviewCardProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const icon = FILE_ICON_MAP[document.mimeType] || "📎";
  const typeLabel = getFileTypeLabel(document.mimeType);
  const sizeLabel = formatFileSize(document.size);

  // Determine status based on extraction and upload state
  let statusColor: string = colors.warning;
  let statusText = "Ready for processing · Text extraction pending";

  if (isExtracting) {
    statusColor = colors.primary;
    statusText = "Extracting text content...";
  } else if (extractionError) {
    statusColor = colors.error;
    statusText = `Extraction failed: ${extractionError}`;
  } else if (uploadStatus === "uploading") {
    statusColor = colors.primary;
    statusText = "Uploading to cloud storage...";
  } else if (uploadStatus === "uploaded") {
    statusColor = colors.success;
    statusText = `✓ Uploaded to cloud · ${extractedLength > 0 ? `${extractedLength} chars extracted` : 'Ready for processing'}`;
  } else if (uploadStatus === "upload-failed") {
    statusColor = colors.error;
    statusText = `Upload failed: ${uploadError || 'Unknown error'} · Using local copy`;
  } else if (extractedLength > 0) {
    statusColor = isPlaceholder ? colors.primary : colors.success;
    statusText = isPlaceholder
      ? "Ready for server-side text extraction"
      : `✓ Extracted ${extractedLength} characters locally`;
  } else if (uploadStatus === "local-only") {
    statusColor = colors.warning;
    statusText = "Local only · Sign in to upload to cloud";
  }

  return (
    <Card style={styles.container} padding={SPACING.md}>
      <View style={styles.row}>
        {/* Icon */}
        <View style={styles.iconBox}>
          <AppText style={styles.icon}>{icon}</AppText>
        </View>

        {/* Metadata */}
        <View style={styles.metaCol}>
          <AppText
            variant="body"
            numberOfLines={1}
            style={styles.fileName}
          >
            {document.name}
          </AppText>
          <AppText variant="caption" color={colors.text.secondary}>
            {typeLabel} · {sizeLabel}
          </AppText>
        </View>

        {/* Remove button */}
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={onRemove}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <AppText variant="caption" color={colors.error} style={styles.removeBtnText}>
            ✕
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Extraction/Upload status */}
      <View style={styles.statusRow}>
        {isExtracting || uploadStatus === "uploading" ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <View
            style={[
              styles.statusDot,
              { backgroundColor: statusColor },
            ]}
        />
        )}
        <AppText variant="caption" color={colors.text.tertiary}>
          {statusText}
        </AppText>
      </View>
    </Card>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "rgba(59, 130, 246, 0.06)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  icon: {
    fontSize: 22,
  },
  metaCol: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    fontWeight: "600",
    color: colors.text.primary,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: SPACING.sm,
  },
  removeBtnText: {
    fontWeight: "700",
    fontSize: 13,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.warning,
  },
});
