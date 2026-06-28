import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "./AppText";
import { Card } from "./Card";
import { SPACING } from "../constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
interface StatCardProps {
  title: string;
  value: string | number;
  iconName: keyof typeof Ionicons.glyphMap;
  color?: string;
}

export function StatCard({ title, value, iconName, color }: StatCardProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const activeColor = color || colors.primary;

  return (
    <Card style={[styles.card, { borderColor: `${activeColor}30`, borderWidth: 1 }]} padding={SPACING.lg}>
      {/* Faded Background Icon */}
      <Ionicons 
        name={iconName} 
        size={64} 
        color={activeColor} 
        style={styles.bgIcon} 
      />
      
      <View style={styles.headerRow}>
        <View style={[styles.iconContainer, { backgroundColor: `${activeColor}15` }]}>
          <Ionicons name={iconName} size={20} color={activeColor} />
        </View>
      </View>
      
      <View style={styles.content}>
        <AppText variant="title" style={styles.value} color={colors.text.primary}>
          {value}
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} style={styles.title}>
          {title}
        </AppText>
      </View>
    </Card>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    overflow: "hidden", // To crop the background icon
    backgroundColor: colors.background, // Ensure solid background for border to pop
    shadowColor: colors.text.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  bgIcon: {
    position: "absolute",
    right: -10,
    bottom: -15,
    opacity: 0.05,
    transform: [{ rotate: "-15deg" }],
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: SPACING.md,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12, // More of a squircle
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    marginTop: SPACING.xs,
  },
  value: {
    fontSize: 28, // Override title just for this massive widget look
    lineHeight: 34,
    marginBottom: 4,
  },
  title: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontWeight: "600",
  },
});
