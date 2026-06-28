import React from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface StatsOverviewProps {
  totalCardsStudied: number;
  quizSessionsCount: number;
  averageQuizAccuracy: number;
}

export function StatsOverview({
  totalCardsStudied,
  quizSessionsCount,
  averageQuizAccuracy,
}: StatsOverviewProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.container}>
      <AppText variant="heading" style={styles.sectionTitle}>
        Your Progress
      </AppText>
      <View style={styles.statsGrid}>
        <View style={styles.statsCol}>
          <Card style={styles.statsCard} variant="elevated" padding={SPACING.md}>
            <AppText style={styles.statsEmoji}>🎴</AppText>
            <AppText variant="subheading" style={styles.statsValue}>
              {totalCardsStudied}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Cards Studied
            </AppText>
          </Card>
        </View>

        <View style={styles.statsCol}>
          <Card style={styles.statsCard} variant="elevated" padding={SPACING.md}>
            <AppText style={styles.statsEmoji}>🏆</AppText>
            <AppText variant="subheading" style={styles.statsValue}>
              {quizSessionsCount}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Quizzes Taken
            </AppText>
          </Card>
        </View>

        <View style={styles.statsCol}>
          <Card style={styles.statsCard} variant="elevated" padding={SPACING.md}>
            <AppText style={styles.statsEmoji}>📈</AppText>
            <AppText variant="subheading" style={styles.statsValue}>
              {averageQuizAccuracy}%
            </AppText>
            <AppText variant="caption" color={colors.text.secondary} align="center">
              Avg Accuracy
            </AppText>
          </Card>
        </View>
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.lg,
  },
  statsGrid: {
    flexDirection: "row",
    marginHorizontal: -SPACING.xs,
  },
  statsCol: {
    flex: 1,
    paddingHorizontal: SPACING.xs,
  },
  statsCard: {
    alignItems: "center",
    backgroundColor: colors.background,
  },
  statsEmoji: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  statsValue: {
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: 2,
  },
});
