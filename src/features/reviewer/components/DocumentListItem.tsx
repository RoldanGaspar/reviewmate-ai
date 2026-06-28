import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { Card } from "../../../components/Card";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { StoredDocumentMetadata } from "../services/documentStorageService";
import { formatFileSize, getFileTypeLabel } from "../services/documentService";

interface DocumentListItemProps {
  document: StoredDocumentMetadata;
  onDelete: () => void;
  isDeleting?: boolean;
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

export function DocumentListItem({
  document,
  onDelete,
  isDeleting = false,
}: DocumentListItemProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const icon = FILE_ICON_MAP[document.mimeType] || "📎";
  const typeLabel = getFileTypeLabel(document.mimeType);
  const sizeLabel = formatFileSize(document.size);
  const dateLabel = new Date(document.createdAt).toLocaleDateString();

  const extractionStatus = document.isPlaceholderExtraction
    ? "Preview mode"
    : document.extractedTextLength
    ? `${document.extractedTextLength} chars extracted`
    : "Not extracted";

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
            {document.originalName}
          </AppText>
          <AppText variant="caption" color={colors.text.secondary}>
            {typeLabel} · {sizeLabel}
          </AppText>
          <AppText variant="caption" color={colors.text.tertiary}>
            {dateLabel}
          </AppText>
        </View>

        {/* Delete button */}
        <TouchableOpacity
          style={[styles.deleteBtn, isDeleting && styles.deleteBtnDisabled]}
          onPress={onDelete}
          disabled={isDeleting}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <AppText variant="caption" color={colors.error} style={styles.deleteBtnText}>
            {isDeleting ? "..." : "✕"}
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Extraction status */}
      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: document.isPlaceholderExtraction
                ? colors.warning
                : document.extractedTextLength
                ? colors.success
                : colors.gray[300],
            },
          ]}
        />
        <AppText variant="caption" color={colors.text.tertiary}>
          {extractionStatus}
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
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: SPACING.sm,
  },
  deleteBtnDisabled: {
    opacity: 0.5,
  },
  deleteBtnText: {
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
  },
});
