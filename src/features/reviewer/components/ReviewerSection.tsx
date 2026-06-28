import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface ReviewerSectionProps {
  iconName: string;
  title: string;
  children: React.ReactNode;
  accentColor?: string;
}

export function ReviewerSection({
  iconName,
  title,
  children,
  accentColor = colors.primary,
}: ReviewerSectionProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <Card style={styles.card} padding={SPACING.lg}>
      <View style={[styles.titleRow, { borderLeftColor: accentColor }]}>
        <Ionicons name={iconName as any} size={22} color={accentColor} style={styles.icon} />
        <AppText variant="subheading" style={styles.title}>
          {title}
        </AppText>
      </View>
      <View style={styles.content}>{children}</View>
    </Card>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 3,
    paddingLeft: SPACING.md,
    marginBottom: SPACING.md,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  title: {
    fontWeight: "700",
    color: colors.text.primary,
  },
  content: {
    paddingLeft: SPACING.xs,
  },
});
