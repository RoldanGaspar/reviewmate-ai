import React from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface StatItem {
  emoji: string;
  value: string | number;
  label: string;
  color: string;
}

interface StatsGridProps {
  totalCardsStudied: number;
  quizSessionsCount: number;
  averageQuizAccuracy: number;
  studyStreak: number;
}

export function StatsGrid({
  totalCardsStudied,
  quizSessionsCount,
  averageQuizAccuracy,
  studyStreak,
}: StatsGridProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const stats: StatItem[] = [
    {
      emoji: "🎴",
      value: totalCardsStudied,
      label: "Cards\nStudied",
      color: colors.secondary,
    },
    {
      emoji: "🏆",
      value: quizSessionsCount,
      label: "Quizzes\nTaken",
      color: colors.success,
    },
    {
      emoji: "🎯",
      value: `${averageQuizAccuracy}%`,
      label: "Avg\nAccuracy",
      color: colors.primary,
    },
    {
      emoji: "🔥",
      value: studyStreak,
      label: "Day\nStreak",
      color: colors.warning,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {stats.map((stat, i) => (
          <View key={i} style={styles.col}>
            <Card style={styles.card} padding={SPACING.md}>
              <AppText style={styles.emoji}>{stat.emoji}</AppText>
              <AppText
                variant="subheading"
                align="center"
                style={[styles.value, { color: stat.color }]}
              >
                {stat.value}
              </AppText>
              <AppText
                variant="caption"
                color={colors.text.secondary}
                align="center"
                style={styles.label}
              >
                {stat.label}
              </AppText>
            </Card>
          </View>
        ))}
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
  },
  grid: {
    flexDirection: "row",
    marginHorizontal: -SPACING.xs,
  },
  col: {
    flex: 1,
    paddingHorizontal: SPACING.xs,
  },
  card: {
    backgroundColor: colors.background,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  emoji: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  value: {
    fontWeight: "800",
    marginBottom: 2,
  },
  label: {
    lineHeight: 14,
    fontWeight: "500",
  },
});
