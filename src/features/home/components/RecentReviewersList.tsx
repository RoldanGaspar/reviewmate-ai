import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

import { Reviewer } from "../../../types";

interface RecentReviewersListProps {
  reviewers: Reviewer[];
  onViewReviewer: (id: string) => void;
  onCreateReviewer: () => void;
  onSeeAll: () => void;
}

export function RecentReviewersList({
  reviewers,
  onViewReviewer,
  onCreateReviewer,
  onSeeAll,
}: RecentReviewersListProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText variant="heading" style={styles.sectionTitle}>
          Recent AI Reviewers
        </AppText>
        {reviewers.length > 0 && (
          <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
            <AppText variant="label" color={colors.primary} style={styles.seeAllText}>
              See All
            </AppText>
          </TouchableOpacity>
        )}
      </View>

      {reviewers.length === 0 ? (
        <Card style={styles.emptyCard} variant="outlined" padding={SPACING.xxl}>
          <AppText style={styles.emptyEmoji}>✨</AppText>
          <AppText variant="subheading" style={styles.emptyTitle}>
            Create Your First Reviewer
          </AppText>
          <AppText
            variant="body"
            color={colors.text.secondary}
            align="center"
            style={styles.emptyDesc}
          >
            Paste your raw notes or textbook transcripts, and watch ReviewMate AI instantly build custom outlines, cards, and quizzes!
          </AppText>
          <TouchableOpacity
            onPress={onCreateReviewer}
            style={styles.emptyBtn}
            activeOpacity={0.8}
          >
            <AppText variant="label" color={colors.text.inverse} style={styles.emptyBtnText}>
              + Generate Study Pack
            </AppText>
          </TouchableOpacity>
        </Card>
      ) : (
        reviewers.slice(0, 3).map((item) => (
          <Card
            key={item.id}
            style={styles.reviewerCard}
            onPress={() => onViewReviewer(item.id)}
            padding={SPACING.lg}
          >
            <View style={styles.reviewerHeader}>
              <AppText variant="subheading" style={styles.reviewerTitle} numberOfLines={1}>
                {item.title}
              </AppText>
              <AppText variant="subheading" color={colors.text.tertiary}>
                →
              </AppText>
            </View>
            <AppText
              variant="body"
              color={colors.text.secondary}
              numberOfLines={2}
              style={styles.reviewerSnippet}
            >
              {item.summary ? item.summary.replace(/[#*📌🔍🛠️💡⚡-]/g, "").trim() : "No summary available"}
            </AppText>
            <AppText variant="caption" color={colors.text.tertiary}>
              Created {new Date(item.createdAt).toLocaleDateString()}
            </AppText>
          </Card>
        ))
      )}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontWeight: "700",
    color: colors.text.primary,
  },
  seeAllText: {
    fontWeight: "700",
  },
  reviewerCard: {
    marginBottom: SPACING.md,
    backgroundColor: colors.background,
  },
  reviewerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xs,
  },
  reviewerTitle: {
    fontWeight: "700",
    color: colors.text.primary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  reviewerSnippet: {
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: colors.background,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  emptyDesc: {
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  emptyBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyBtnText: {
    fontWeight: "700",
  },
});
