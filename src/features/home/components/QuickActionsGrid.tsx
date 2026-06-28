import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface QuickActionsGridProps {
  onPasteNotes: () => void;
  onUploadDocument: () => void;
  onGenerateReviewer: () => void;
  onStartQuiz: () => void;
}

export function QuickActionsGrid({
  onPasteNotes,
  onUploadDocument,
  onGenerateReviewer,
  onStartQuiz,
}: QuickActionsGridProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const actions = [
    {
      title: "Paste Notes",
      subtitle: "Paste lectures",
      emoji: "✍️",
      color: colors.primary,
      onPress: onPasteNotes,
    },
    {
      title: "Upload Doc",
      subtitle: "PDF / TXT files",
      emoji: "📂",
      color: colors.secondary,
      onPress: onUploadDocument,
    },
    {
      title: "Generate AI",
      subtitle: "Instant pack",
      emoji: "✨",
      color: colors.warning,
      onPress: onGenerateReviewer,
    },
    {
      title: "Start Quiz",
      subtitle: "Assess retention",
      emoji: "🎯",
      color: colors.success,
      onPress: onStartQuiz,
    },
  ];

  return (
    <View style={styles.container}>
      <AppText variant="heading" style={styles.sectionTitle}>
        Quick Actions
      </AppText>
      <View style={styles.grid}>
        {actions.map((item, index) => (
          <View key={index} style={styles.col}>
            <TouchableOpacity
              onPress={item.onPress}
              activeOpacity={0.8}
              style={[styles.actionCard, { borderLeftColor: item.color }]}
            >
              <View style={styles.iconContainer}>
                <AppText style={styles.emoji}>{item.emoji}</AppText>
              </View>
              <View style={styles.textContainer}>
                <AppText variant="label" style={styles.title}>
                  {item.title}
                </AppText>
                <AppText variant="caption" color={colors.text.secondary}>
                  {item.subtitle}
                </AppText>
              </View>
            </TouchableOpacity>
          </View>
        ))}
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -SPACING.xs,
  },
  col: {
    width: "50%",
    paddingHorizontal: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  actionCard: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: SPACING.md,
    alignItems: "center",
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gray[50],
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  emoji: {
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: 2,
  },
});
