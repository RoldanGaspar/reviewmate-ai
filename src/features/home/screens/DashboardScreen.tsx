import React from "react";
import { StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAppStore } from "../../../store/app.store";
import { ScreenContainer } from "../../../components/ScreenContainer";
import {
  WelcomeHeader,
  StatsOverview,
  QuickActionsGrid,
  RecentReviewersList,
} from "../components";

export function DashboardScreen() {
  const router = useRouter();
  const { user, reviewers, stats } = useAppStore();

  const handleCreateReviewer = () => {
    // Navigate to reviewers tab and activate the note compiler overlay
    router.push("/(tabs)/reviewers?forceCreate=true");
  };

  const handleViewReviewer = (id: string) => {
    // Route to notebooks list and load detailed segment panels for specified id
    router.push({
      pathname: "/(tabs)/reviewers",
      params: { reviewerId: id },
    });
  };

  const handleSeeAll = () => {
    router.push("/(tabs)/reviewers");
  };

  const handleStartQuiz = () => {
    router.push("/(tabs)/quiz");
  };

  return (
    <ScreenContainer scrollable safe style={styles.container}>
      {/* 1. Welcome Greeting Banner */}
      <WelcomeHeader
        userName={user?.name || "Scholar"}
        studyStreak={stats.studyStreak}
      />

      {/* 2. Visual Spacing Statistics Overview Card */}
      <StatsOverview
        totalCardsStudied={stats.totalCardsStudied}
        quizSessionsCount={stats.quizSessionsCount}
        averageQuizAccuracy={stats.averageQuizAccuracy}
      />

      {/* 3. Reusable Grid Action Card Buttons */}
      <QuickActionsGrid
        onPasteNotes={handleCreateReviewer}
        onUploadDocument={handleCreateReviewer}
        onGenerateReviewer={handleCreateReviewer}
        onStartQuiz={handleStartQuiz}
      />

      {/* 4. Feeds lists of recently created study materials */}
      <RecentReviewersList
        reviewers={reviewers}
        onViewReviewer={handleViewReviewer}
        onCreateReviewer={handleCreateReviewer}
        onSeeAll={handleSeeAll}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F9FAFB",
  },
});
