import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface StudyProgressBarProps {
  current: number;
  total: number;
  masteredCount: number;
  reviewCount: number;
}

export function StudyProgressBar({
  current,
  total,
  masteredCount,
  reviewCount,
}: StudyProgressBarProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const fillPercent = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="label" color={colors.text.secondary}>
          Card {current + 1} of {total}
        </AppText>
        <View style={styles.counters}>
          <View style={styles.counterBadge}>
            <AppText variant="caption" color={colors.success} style={styles.counterText}>
              ✅ {masteredCount}
            </AppText>
          </View>
          <View style={[styles.counterBadge, styles.reviewBadge]}>
            <AppText variant="caption" color={colors.error} style={styles.counterText}>
              🔄 {reviewCount}
            </AppText>
          </View>
        </View>
      </View>

      {/* Track */}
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
  counters: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  counterBadge: {
    backgroundColor: "rgba(16,185,129,0.08)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.2)",
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: SPACING.sm,
  },
  reviewBadge: {
    backgroundColor: "rgba(239,68,68,0.08)",
    borderColor: "rgba(239,68,68,0.2)",
  },
  counterText: {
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
