import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { Button } from "../../../components/Button";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface SessionCompleteProps {
  totalCards: number;
  masteredCount: number;
  reviewCount: number;
  accuracy: number;
  onStudyAgain: () => void;
  onGoHome: () => void;
}

export function SessionComplete({
  totalCards,
  masteredCount,
  reviewCount,
  accuracy,
  onStudyAgain,
  onGoHome,
}: SessionCompleteProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const grade =
    accuracy >= 90 ? "🏆 Outstanding!" :
    accuracy >= 70 ? "🎉 Great job!" :
    accuracy >= 50 ? "📈 Keep going!" :
    "💪 Practice more!";

  return (
    <View style={styles.container}>
      <Card style={styles.card} padding={SPACING.xxl}>
        <AppText style={styles.trophyEmoji} align="center">🎴</AppText>

        <AppText variant="subtitle" align="center" style={styles.title}>
          Deck Complete!
        </AppText>

        <AppText variant="body" color={colors.text.secondary} align="center" style={styles.grade}>
          {grade}
        </AppText>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.primary }]}>
              {totalCards}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Cards{"\n"}Reviewed
            </AppText>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.success }]}>
              {masteredCount}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Mastered
            </AppText>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.error }]}>
              {reviewCount}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              To Review
            </AppText>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <AppText
              variant="subtitle"
              style={[
                styles.statValue,
                { color: accuracy >= 70 ? colors.success : colors.warning },
              ]}
            >
              {accuracy}%
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Accuracy
            </AppText>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            label="🔄 Study Again"
            onPress={onStudyAgain}
            fullWidth
          />
          <TouchableOpacity
            onPress={onGoHome}
            style={styles.homeLink}
            activeOpacity={0.7}
          >
            <AppText variant="label" color={colors.primary} style={styles.homeLinkText}>
              ← Back to Dashboard
            </AppText>
          </TouchableOpacity>
        </View>
      </Card>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
  },
  card: {
    backgroundColor: colors.background,
    alignItems: "center",
  },
  trophyEmoji: {
    fontSize: 52,
    marginBottom: SPACING.lg,
  },
  title: {
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  grade: {
    marginBottom: SPACING.xxl,
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: colors.gray[50],
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: SPACING.xs,
  },
  statValue: {
    fontWeight: "800",
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: SPACING.xs,
  },
  actions: {
    width: "100%",
    gap: SPACING.md,
  },
  homeLink: {
    alignItems: "center",
    paddingVertical: SPACING.xs,
  },
  homeLinkText: {
    fontWeight: "700",
  },
});
