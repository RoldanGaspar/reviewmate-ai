export const TYPOGRAPHY = {
  fontFamily: {
    regular: "Outfit_400Regular",
    medium: "Outfit_500Medium",
    semibold: "Outfit_600SemiBold",
    bold: "Outfit_700Bold",
    heavy: "Outfit_800ExtraBold",
  },
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    xxxl: 36,
  },
  weights: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    heavy: "800",
  } as const,
  lineHeights: {
    tight: 18,
    normal: 24,
    relaxed: 28,
    loose: 40,
  },
} as const;
