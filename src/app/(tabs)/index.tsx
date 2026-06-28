import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../../../src/store/app.store";
import { AppText, Card, StatCard, ScreenContainer } from "../../../src/components";
import { SPACING } from "../../../src/constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../../../src/constants/colors";

export default function HomeScreen() {
  const router = useRouter();
  const { reviewers, flashcards, quizzes, stats } = useAppStore();
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  // Format date
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const recentReviewers = reviewers.slice(0, 3);

  return (
    <ScreenContainer contentContainerStyle={{ paddingHorizontal: 0, paddingVertical: 0 }} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <AppText variant="caption" color={colors.text.secondary}>
            {today}
          </AppText>
          <AppText variant="title" style={styles.greeting}>
            Ready to study?
          </AppText>
        </View>

        {/* Primary CTA */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push({ pathname: "/reviewers", params: { forceCreate: "true" } } as any)}
          style={styles.ctaContainer}
        >
          <View style={styles.ctaCard}>
            <View style={styles.ctaIconBox}>
              <Ionicons name="add" size={32} color="#FFFFFF" />
            </View>
            <View style={styles.ctaTextContainer}>
              <AppText variant="subtitle" color="#FFFFFF">
                Create Reviewer
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.8)" style={{ marginTop: 2 }}>
                Upload notes or PDFs to generate an AI study pack
              </AppText>
            </View>
          </View>
        </TouchableOpacity>

        {/* Global Stats */}
        <View style={styles.section}>
          <AppText variant="heading" style={styles.sectionTitle}>
            Your Progress
          </AppText>
          <View style={styles.statsRow}>
            <StatCard
              title="Reviewers"
              value={reviewers.length}
              iconName="library"
              color={colors.primary}
            />
            <StatCard
              title="Avg Quiz Score"
              value={`${Math.round(stats?.averageQuizAccuracy || 0)}%`}
              iconName="analytics"
              color={colors.secondary}
            />
          </View>
          <View style={[styles.statsRow, { marginTop: SPACING.md }]}>
            <StatCard
              title="Flashcards Mastered"
              value={stats?.totalCardsStudied || 0}
              iconName="flame"
              color={colors.warning}
            />
            <StatCard
              title="Study Streak"
              value={`${stats?.studyStreak || 0} days`}
              iconName="calendar"
              color={colors.success}
            />
          </View>
        </View>

        {/* Recent Library */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="heading">Recent Reviewers</AppText>
            {reviewers.length > 0 && (
              <TouchableOpacity onPress={() => router.push("/reviewers" as any)}>
                <AppText variant="caption" color={colors.primary} style={{ fontWeight: "600" }}>
                  See All
                </AppText>
              </TouchableOpacity>
            )}
          </View>

          {recentReviewers.length > 0 ? (
            recentReviewers.map((reviewer) => (
              <TouchableOpacity
                key={reviewer.id}
                activeOpacity={0.7}
                onPress={() => router.push({ pathname: "/reviewers", params: { reviewerId: reviewer.id } } as any)}
              >
                <Card padding={SPACING.md} style={styles.recentCard}>
                  <View style={styles.recentIconBox}>
                    <Ionicons name="book" size={24} color={colors.primary} />
                  </View>
                  <View style={styles.recentTextContainer}>
                    <AppText variant="subheading" numberOfLines={1}>
                      {reviewer.title}
                    </AppText>
                    <AppText variant="caption" color={colors.text.secondary}>
                      Created {new Date(reviewer.createdAt).toLocaleDateString()}
                    </AppText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
                </Card>
              </TouchableOpacity>
            ))
          ) : (
            <Card padding={SPACING.lg} style={styles.emptyCard}>
              <Ionicons name="documents-outline" size={32} color={colors.text.tertiary} style={{ marginBottom: SPACING.sm }} />
              <AppText variant="body" color={colors.text.secondary} style={{ textAlign: "center" }}>
                You haven't created any reviewers yet. Upload notes to get started!
              </AppText>
            </Card>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: Platform.OS === "ios" ? 20 : 40,
    paddingBottom: SPACING.sm,
  },
  greeting: {
    marginTop: 4,
  },
  ctaContainer: {
    paddingHorizontal: SPACING.xl,
    marginVertical: SPACING.md,
  },
  ctaCard: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  ctaTextContainer: {
    flex: 1,
  },
  section: {
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  recentIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  recentTextContainer: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  emptyCard: {
    alignItems: "center",
    justifyContent: "center",
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "transparent",
    elevation: 0,
    shadowOpacity: 0,
  },
});

