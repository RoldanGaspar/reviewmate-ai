import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { Button } from "../../../components/Button";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface QuizResultProps {
  quizTitle: string;
  totalQuestions: number;
  score: number;
  onRetry: () => void;
  onGoHome: () => void;
}

export function QuizResult({
  quizTitle,
  totalQuestions,
  score,
  onRetry,
  onGoHome,
}: QuizResultProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const wrong = totalQuestions - score;

  const { emoji, label, accentColor } =
    accuracy === 100
      ? { emoji: "👑", label: "Perfect Score!", accentColor: colors.warning }
      : accuracy >= 80
      ? { emoji: "🌟", label: "Excellent!", accentColor: colors.success }
      : accuracy >= 60
      ? { emoji: "👍", label: "Good Job!", accentColor: colors.primary }
      : { emoji: "📚", label: "Keep Studying!", accentColor: colors.error };

  return (
    <View style={styles.container}>
      <Card style={styles.card} padding={SPACING.xxl}>
        {/* Trophy */}
        <AppText style={styles.trophy} align="center">{emoji}</AppText>
        <AppText variant="subtitle" align="center" style={[styles.label, { color: accentColor }]}>
          {label}
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} align="center" style={styles.quizTitle}>
          {quizTitle}
        </AppText>

        {/* Score ring */}
        <View style={[styles.scoreRing, { borderColor: accentColor }]}>
          <AppText variant="title" style={[styles.scorePercent, { color: accentColor }]}>
            {accuracy}%
          </AppText>
          <AppText variant="caption" color={colors.text.secondary}>
            Accuracy
          </AppText>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.primary }]}>
              {totalQuestions}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Total
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.success }]}>
              {score}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Correct
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <AppText variant="subtitle" style={[styles.statValue, { color: colors.error }]}>
              {wrong}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Wrong
            </AppText>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button label="🔄 Retry Quiz" onPress={onRetry} fullWidth />
          <TouchableOpacity onPress={onGoHome} style={styles.homeLink} activeOpacity={0.7}>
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
  trophy: {
    fontSize: 52,
    marginBottom: SPACING.sm,
  },
  label: {
    fontWeight: "800",
    marginBottom: SPACING.xs,
  },
  quizTitle: {
    marginBottom: SPACING.xl,
    fontStyle: "italic",
  },
  scoreRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.xl,
  },
  scorePercent: {
    fontWeight: "900",
  },
  statsRow: {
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
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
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
