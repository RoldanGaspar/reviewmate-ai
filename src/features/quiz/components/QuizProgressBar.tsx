import React from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface QuizProgressBarProps {
  current: number;
  total: number;
  score: number;
}

export function QuizProgressBar({ current, total, score }: QuizProgressBarProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const fillPercent = total > 0 ? ((current + 1) / total) * 100 : 0;
  const accuracy = current > 0 ? Math.round((score / current) * 100) : null;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="label" color={colors.text.secondary}>
          Question {current + 1} of {total}
        </AppText>
        <View style={styles.scoreBadge}>
          <AppText variant="caption" color={colors.primary} style={styles.scoreText}>
            ✓ {score} correct
            {accuracy !== null ? `  ·  ${accuracy}%` : ""}
          </AppText>
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${fillPercent}%` }]} />
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  scoreBadge: {
    backgroundColor: "rgba(59,130,246,0.07)",
    borderWidth: 1,
    borderColor: "rgba(59,130,246,0.18)",
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: SPACING.md,
  },
  scoreText: {
    fontWeight: "700",
  },
  track: {
    height: 6,
    backgroundColor: colors.gray[200],
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
});
