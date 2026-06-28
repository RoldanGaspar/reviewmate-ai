import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface ReviewerCardProps {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  flashcardCount: number;
  hasQuiz: boolean;
  isGrid?: boolean;
  onPress: () => void;
  onDelete: () => void;
}

function extractSubject(title: string): string {
  const match = title.match(/\[([^\]]+)\]/);
  return match ? match[1] : "General";
}

function cleanTitle(title: string): string {
  return title.replace(/\[[^\]]+\]\s*/g, "").trim();
}

function getSnippet(content: string): string {
  return content
    .replace(/[#*📌🔍🛠️💡⚡✨→←-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

const SUBJECT_COLORS: Record<string, { bg: string; text: (colors: ThemeColors) => string; border: string }> = {
  Technology: { bg: "rgba(59,130,246,0.08)", text: (c) => c.primary, border: "rgba(59,130,246,0.2)" },
  Science: { bg: "rgba(16,185,129,0.08)", text: (c) => c.success, border: "rgba(16,185,129,0.2)" },
  Business: { bg: "rgba(245,158,11,0.08)", text: (c) => c.warning, border: "rgba(245,158,11,0.2)" },
  History: { bg: "rgba(239,68,68,0.08)", text: (c) => c.error, border: "rgba(239,68,68,0.2)" },
  General: { bg: "rgba(139,92,246,0.08)", text: (c) => c.secondary, border: "rgba(139,92,246,0.2)" },
};

export function ReviewerCard({
  title,
  content,
  createdAt,
  flashcardCount,
  hasQuiz,
  isGrid = false,
  onPress,
  onDelete,
}: ReviewerCardProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const subject = extractSubject(title);
  const cleanedTitle = cleanTitle(title);
  const snippet = getSnippet(content);
  const subjectStyle = SUBJECT_COLORS[subject] ?? SUBJECT_COLORS.General;

  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Card style={[styles.card, isGrid && styles.gridCard]} onPress={onPress} padding={isGrid ? SPACING.md : SPACING.lg}>
      {/* Top row: subject badge + delete */}
      <View style={[styles.topRow, isGrid && styles.gridTopRow]}>
        <View style={[styles.subjectBadge, { backgroundColor: subjectStyle.bg, borderColor: subjectStyle.border }]}>
          <AppText variant="caption" style={[styles.subjectText, { color: subjectStyle.text(colors) }]}>
            {subject}
          </AppText>
        </View>
        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={20} color={colors.text.tertiary} />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <AppText variant={isGrid ? "body" : "subheading"} numberOfLines={isGrid ? 2 : 2} style={styles.title}>
        {cleanedTitle}
      </AppText>

      {/* Content snippet */}
      {!isGrid && (
        <AppText variant="body" color={colors.text.secondary} numberOfLines={2} style={styles.snippet}>
          {snippet}
        </AppText>
      )}

      {/* Footer: metadata row */}
      <View style={[styles.footer, isGrid && styles.gridFooter]}>
        {!isGrid ? (
          <>
            <View style={styles.metaRow}>
              {flashcardCount > 0 && (
                <View style={styles.metaChip}>
                  <Ionicons name="layers" size={12} color={colors.secondary} style={{ marginRight: 4 }} />
                  <AppText variant="caption" color={colors.secondary} style={styles.metaChipText}>
                    {flashcardCount} cards
                  </AppText>
                </View>
              )}
              {hasQuiz && (
                <View style={[styles.metaChip, styles.quizChip]}>
                  <Ionicons name="school" size={12} color={colors.success} style={{ marginRight: 4 }} />
                  <AppText variant="caption" color={colors.success} style={styles.metaChipText}>
                    Quiz ready
                  </AppText>
                </View>
              )}
            </View>
            <AppText variant="caption" color={colors.text.tertiary}>
              {formattedDate}
            </AppText>
          </>
        ) : (
          <AppText variant="caption" color={colors.text.tertiary}>
            {formattedDate}
          </AppText>
        )}
      </View>
    </Card>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    marginBottom: SPACING.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  gridCard: {
    flex: 1,
    height: 140, // fixed height for grid to look balanced
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  gridTopRow: {
    marginBottom: SPACING.xs,
  },
  subjectBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: SPACING.md,
  },
  subjectText: {
    fontWeight: "700",
  },
  deleteIcon: {
    fontSize: 16,
  },
  title: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  snippet: {
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  gridFooter: {
    justifyContent: "flex-end",
    marginTop: 0,
  },
  metaRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(139,92,246,0.07)",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.15)",
    borderRadius: 20,
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
  },
  quizChip: {
    backgroundColor: "rgba(16,185,129,0.07)",
    borderColor: "rgba(16,185,129,0.15)",
  },
  metaChipText: {
    fontWeight: "600",
  },
});
