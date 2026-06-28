import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface WelcomeHeaderProps {
  userName: string;
  studyStreak: number;
}

export function WelcomeHeader({ userName, studyStreak }: WelcomeHeaderProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.header}>
      <View>
        <AppText variant="caption" color={colors.text.secondary}>
          Welcome back,
        </AppText>
        <AppText variant="subtitle" style={styles.username}>
          {userName || "Scholar"}! 👋
        </AppText>
      </View>
      <View style={styles.streakBadge}>
        <AppText variant="caption" color={colors.warning} style={styles.streakText}>
          🔥 {studyStreak} day streak
        </AppText>
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xxl,
  },
  username: {
    fontWeight: "800",
    color: colors.text.primary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(245, 158, 11, 0.08)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.15)",
  },
  streakText: {
    fontWeight: "700",
  },
});
