import React from "react";
import { StyleSheet, TouchableOpacity, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface ReviewerHeaderProps {
  title: string;
  subject: string;
  createdAt: Date;
  onBack: () => void;
  onLayout?: (event: any) => void;
}

export function ReviewerHeader({
  title,
  subject,
  createdAt,
  onBack,
  onLayout,
}: ReviewerHeaderProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const insets = useSafeAreaInsets();
  return (
    <BlurView onLayout={onLayout} intensity={Platform.OS === "ios" ? 80 : 100} tint="light" style={[styles.container, { paddingTop: Math.max(insets.top, SPACING.md) + SPACING.sm }]}>
      <TouchableOpacity 
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onBack();
        }} 
        style={styles.backBtn} 
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={24} color={colors.primary} />
        <AppText variant="label" color={colors.primary} style={styles.backText}>
          Library
        </AppText>
      </TouchableOpacity>

      <View style={styles.titleRow}>
        <AppText variant="subtitle" style={styles.title} numberOfLines={2}>
          {title.replace(/\[[^\]]+\]\s*/g, "")}
        </AppText>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.subjectBadge}>
          <Ionicons name="book-outline" size={14} color={colors.primary} style={{ marginRight: 4 }} />
          <AppText variant="caption" color={colors.primary} style={styles.subjectText}>
            {subject}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.text.tertiary}>
          {new Date(createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </AppText>
      </View>
    </BlurView>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: Platform.OS === "ios" ? "rgba(255, 255, 255, 0.7)" : "#FFFFFF",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginBottom: SPACING.sm,
    marginLeft: -8, // pull back icon to align text
  },
  backText: {
    fontWeight: "600",
    fontSize: 16,
  },
  titleRow: {
    marginBottom: SPACING.sm,
  },
  title: {
    fontWeight: "800",
    color: colors.text.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  subjectBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 122, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.2)",
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: SPACING.md,
  },
  subjectText: {
    fontWeight: "600",
  },
});
