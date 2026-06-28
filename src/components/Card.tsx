import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
  StyleProp,
} from "react-native";
import { useAppStyles, ThemeColors } from "../constants/colors";
interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: "elevated" | "outlined" | "flat";
  padding?: number;
}

export function Card({
  children,
  style,
  onPress,
  variant = "elevated",
  padding = 16,
}: CardProps) {
  const styles = useAppStyles(themeStyles);
  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    styles[variant],
    { padding },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={cardStyle}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
  },
  elevated: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: "rgba(229, 231, 235, 0.2)",
    shadowColor: colors.gray[900] || '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  outlined: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  flat: {
    backgroundColor: colors.gray[100],
  },
});
