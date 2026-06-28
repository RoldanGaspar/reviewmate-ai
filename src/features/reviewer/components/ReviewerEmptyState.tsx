import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { TYPOGRAPHY } from "../../../constants/typography";

interface ReviewerEmptyStateProps {
  isFiltered: boolean;
  onCreateReviewer: () => void;
}

export function ReviewerEmptyState({
  isFiltered,
  onCreateReviewer,
}: ReviewerEmptyStateProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  if (isFiltered) {
    return (
      <View style={styles.container}>
        <Ionicons name="search" size={48} color={colors.text.tertiary} style={styles.emoji} />
        <AppText variant="subheading" align="center" style={styles.title}>
          No Results Found
        </AppText>
        <AppText variant="body" color={colors.text.secondary} align="center">
          Try a different keyword or clear the search bar.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.emptyCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="documents-outline" size={56} color={colors.primary} />
          <View style={styles.sparkleBadge}>
            <Ionicons name="sparkles" size={16} color="#FFFFFF" />
          </View>
        </View>

        <AppText variant="subheading" align="center" style={styles.title}>
          No Reviewers Yet
        </AppText>
        
        <AppText
          variant="body"
          color={colors.text.secondary}
          align="center"
          style={styles.desc}
        >
          Paste your notes or study materials and let ReviewMate AI build a custom summary, flashcards, and quiz in seconds.
        </AppText>

        <TouchableOpacity
          onPress={onCreateReviewer}
          style={styles.createBtn}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={20} color={colors.text.inverse} style={{ marginRight: 8 }} />
          <AppText variant="body" color={colors.text.inverse} style={styles.createBtnText}>
            Generate First Reviewer
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  emptyCard: {
    width: "100%",
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xxxl,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.border,
    borderRadius: 24,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.xl,
  },
  sparkleBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.gray[50],
  },
  title: {
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: SPACING.md,
    fontSize: 22,
  },
  desc: {
    lineHeight: 24,
    marginBottom: SPACING.xxl,
    paddingHorizontal: SPACING.md,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: 30,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  createBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
  },
});
