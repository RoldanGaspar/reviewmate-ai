import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface FlashcardPreviewItem {
  id: string;
  front: string;
  back: string;
}

interface FlashcardPreviewStripProps {
  cards: FlashcardPreviewItem[];
  totalCount: number;
  onStudyAll: () => void;
}

export function FlashcardPreviewStrip({
  cards,
  totalCount,
  onStudyAll,
}: FlashcardPreviewStripProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const preview = cards.slice(0, 2);

  return (
    <View style={styles.container}>
      {preview.map((card, index) => (
        <View key={card.id} style={styles.cardRow}>
          <View style={styles.indexBadge}>
            <AppText variant="caption" color={colors.text.inverse} style={styles.indexText}>
              {index + 1}
            </AppText>
          </View>
          <View style={styles.cardContent}>
            <AppText variant="label" style={styles.front} numberOfLines={2}>
              {card.front}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} numberOfLines={2}>
              {card.back}
            </AppText>
          </View>
        </View>
      ))}

      {totalCount > 2 && (
        <AppText variant="caption" color={colors.text.tertiary} style={styles.moreText}>
          +{totalCount - 2} more flashcards
        </AppText>
      )}

      <TouchableOpacity style={styles.studyBtn} onPress={onStudyAll} activeOpacity={0.8}>
        <AppText variant="label" color={colors.text.inverse} style={styles.studyBtnText}>
          🎴 Study All {totalCount} Cards
        </AppText>
      </TouchableOpacity>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gray[50],
    borderRadius: 10,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  indexBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  indexText: {
    fontWeight: "700",
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  front: {
    fontWeight: "600",
    color: colors.text.primary,
    flexShrink: 1,
  },
  moreText: {
    textAlign: "center",
    paddingVertical: SPACING.xs,
  },
  studyBtn: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.xs,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  studyBtnText: {
    fontWeight: "700",
  },
});
