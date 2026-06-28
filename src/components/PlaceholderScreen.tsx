import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
import { Button } from "./Button";

interface PlaceholderScreenProps {
  title: string;
  description: string;
  iconName?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function PlaceholderScreen({
  title,
  description,
  actionLabel,
  onActionPress,
}: PlaceholderScreenProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>✨</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onActionPress && (
        <View style={styles.buttonContainer}>
          <Button label={actionLabel} onPress={onActionPress} />
        </View>
      )}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  iconText: {
    fontSize: 36,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text.primary,
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: colors.text.secondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  buttonContainer: {
    width: "60%",
  },
});
