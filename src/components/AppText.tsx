import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";
import { TYPOGRAPHY } from "../constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
interface AppTextProps extends TextProps {
  variant?:
    | "title"
    | "subtitle"
    | "heading"
    | "subheading"
    | "body"
    | "caption"
    | "label";
  color?: string;
  align?: "auto" | "left" | "center" | "right" | "justify";
}

export function AppText({
  children,
  variant = "body",
  color,
  align = "auto",
  style,
  ...props
}: AppTextProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  
  const textStyle = [
    styles.base,
    styles[variant],
    color ? { color } : null,
    align ? { textAlign: align } : null,
    style,
  ];

  return (
    <Text style={textStyle} {...props}>
      {children}
    </Text>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  base: {
    color: colors.text.primary,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.heavy,
    fontSize: TYPOGRAPHY.sizes.xxxl,
    lineHeight: TYPOGRAPHY.lineHeights.loose,
    letterSpacing: 0.4,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.sizes.xxl,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed,
    letterSpacing: 0.35,
  },
  heading: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.sizes.xl,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed,
    letterSpacing: 0.3,
  },
  subheading: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: TYPOGRAPHY.sizes.lg,
    lineHeight: TYPOGRAPHY.lineHeights.normal,
    letterSpacing: 0.2,
  },
  body: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.sizes.md,
    lineHeight: TYPOGRAPHY.lineHeights.normal,
    letterSpacing: 0.1,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: TYPOGRAPHY.lineHeights.tight,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.sizes.xs,
    lineHeight: TYPOGRAPHY.lineHeights.tight,
    color: colors.text.tertiary,
    letterSpacing: 0.1,
  },
});
