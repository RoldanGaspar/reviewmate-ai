import React from "react";
import { ScrollView, StyleSheet, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../../../store/app.store";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { AppText } from "../../../components/AppText";
import { Button } from "../../../components/Button";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { QuizProgressBar, QuestionCard, QuizResult } from "../components";
import { useQuizSession } from "../hooks/useQuizSession";

export function QuizScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const params = useLocalSearchParams();
  const reviewerId = params.reviewerId as string | undefined;

  const { quizzes, reviewers } = useAppStore();
  const insets = useSafeAreaInsets();

  // ── Select quiz ─────────────────────────────────────────────────────────────
  const filteredQuizzes = reviewerId
    ? quizzes.filter((q) => q.reviewerId === reviewerId)
    : quizzes;

  const activeQuiz = filteredQuizzes[0] ?? null;

  const selectedReviewer = reviewerId
    ? reviewers.find((r) => r.id === reviewerId)
    : null;

  const quizTitle =
    activeQuiz?.title ??
    selectedReviewer?.title.replace(/\[[^\]]+\]\s*/g, "") ??
    "Study Quiz";

  // ── Session logic ───────────────────────────────────────────────────────────
  const session = useQuizSession(activeQuiz);

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!activeQuiz || session.totalQuestions === 0) {
    return (
      <ScreenContainer safe>
        <View style={styles.centeredState}>
          <AppText style={styles.stateEmoji}>
            <Ionicons name="trophy" size={52} color={colors.text.tertiary} />
          </AppText>
          <AppText variant="subheading" align="center" style={styles.stateTitle}>
            No Quiz Available
          </AppText>
          <AppText
            variant="body"
            color={colors.text.secondary}
            align="center"
            style={styles.stateDesc}
          >
            {reviewerId
              ? "This reviewer doesn't have a quiz yet. Try regenerating it."
              : "Generate an AI Reviewer first to unlock a quiz!"}
          </AppText>
          <Button
            label="Go to Reviewers"
            onPress={() => router.push("/(tabs)/reviewers")}
          />
        </View>
      </ScreenContainer>
    );
  }

  // ── Quiz complete ───────────────────────────────────────────────────────────
  if (session.isComplete) {
    return (
      <ScreenContainer safe style={styles.completeBg}>
        <QuizResult
          quizTitle={quizTitle}
          totalQuestions={session.totalQuestions}
          score={session.score}
          onRetry={session.reset}
          onGoHome={() => router.replace("/(tabs)")}
        />
      </ScreenContainer>
    );
  }

  // ── Active quiz ─────────────────────────────────────────────────────────────
  const isLastQuestion = session.currentIndex === session.totalQuestions - 1;

  return (
    <View style={styles.root}>
      {/* ── Sticky header ─────────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, SPACING.lg) + SPACING.md }]}>
        <AppText variant="subheading" numberOfLines={1} style={styles.headerTitle}>
          {quizTitle}
        </AppText>
      </View>

      {/* ── Progress bar ──────────────────────────────────────────────────── */}
      <QuizProgressBar
        current={session.currentIndex}
        total={session.totalQuestions}
        score={session.score}
      />

      {/* ── Scrollable question + options + explanation ────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {session.currentQuestion && (
          <QuestionCard
            questionNumber={session.currentIndex + 1}
            questionText={session.currentQuestion.question}
            options={session.currentQuestion.options}
            selectedOption={session.selectedOption}
            isSubmitted={session.isSubmitted}
            correctAnswer={session.currentQuestion.correctAnswer}
            explanation={session.currentQuestion.explanation}
            onSelectOption={session.selectOption}
          />
        )}
        {/* Spacer so footer doesn't cover explanation */}
        <View style={styles.scrollSpacer} />
      </ScrollView>

      {/* ── Sticky footer: submit or next ─────────────────────────────────── */}
      <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint="light" style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.md }]}>
        {!session.isSubmitted ? (
          <Button
            label="Submit Answer"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              session.submitAnswer();
            }}
            disabled={session.selectedOption === null}
            fullWidth
          />
        ) : (
          <Button
            label={isLastQuestion ? "View Results 🎉" : "Next Question →"}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              session.nextQuestion();
            }}
            fullWidth
          />
        )}
      </BlurView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontWeight: "700",
    color: colors.text.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.massive,
  },
  scrollSpacer: {
    height: 80,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.xl,
    backgroundColor: Platform.OS === "ios" ? "rgba(255, 255, 255, 0.7)" : "#FFFFFF",
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  completeBg: {
    backgroundColor: colors.gray[50],
  },
  centeredState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxxl,
    gap: SPACING.lg,
  },
  stateEmoji: {
    fontSize: 52,
  },
  stateTitle: {
    fontWeight: "700",
    color: colors.text.primary,
  },
  stateDesc: {
    lineHeight: 22,
  },
});
