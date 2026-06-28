import React from "react";
import { View, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "./AppText";
import { SPACING } from "../constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
interface SettingsRowProps {
  iconName: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  iconColor?: string;
  onPress?: () => void;
  destructive?: boolean;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

export function SettingsRow({
  iconName,
  title,
  subtitle,
  iconColor,
  onPress,
  destructive = false,
  rightElement,
  style,
}: SettingsRowProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const activeIconColor = iconColor || colors.primary;

  const content = (
    <View style={[styles.container, style]}>
      <View style={[styles.iconBox, { backgroundColor: destructive ? `${colors.error}15` : `${activeIconColor}15` }]}>
        <Ionicons name={iconName} size={20} color={destructive ? colors.error : activeIconColor} />
      </View>
      <View style={styles.textContainer}>
        <AppText variant="body" style={[styles.title, destructive && { color: colors.error }]}>
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="caption" color={colors.text.tertiary}>
            {subtitle}
          </AppText>
        )}
      </View>
      {rightElement ? (
        rightElement
      ) : (
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  textContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontWeight: "500",
  },
});
