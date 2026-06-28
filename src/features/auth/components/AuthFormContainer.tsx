import React from "react";
import { StyleSheet, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface AuthFormContainerProps {
  children: React.ReactNode;
  errorMessage?: string | null;
}

export function AuthFormContainer({
  children,
  errorMessage,
}: AuthFormContainerProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <Card style={styles.card} padding={SPACING.xxl}>
      {errorMessage && (
        <View style={styles.errorBanner}>
          <AppText variant="caption" color={colors.error} style={styles.errorText}>
            ⚠️ {errorMessage}
          </AppText>
        </View>
      )}
      <View style={styles.content}>{children}</View>
    </Card>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  errorBanner: {
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  errorText: {
    fontWeight: "600",
    lineHeight: 18,
  },
  content: {
    width: "100%",
  },
});
