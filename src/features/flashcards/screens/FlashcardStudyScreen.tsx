import React from "react";
import { StyleSheet, TouchableOpacity, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../../../store/app.store";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { AppText } from "../../../components/AppText";
import { Button } from "../../../components/Button";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { FlashCard, StudyProgressBar, SessionComplete } from "../components";
import { useFlashcardSession } from "../hooks/useFlashcardSession";

export function FlashcardStudyScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const params = useLocalSearchParams();
  const reviewerId = params.reviewerId as string | undefined;

  const { flashcards, reviewers } = useAppStore();
  const insets = useSafeAreaInsets();

  // ── Filter cards ────────────────────────────────────────────────────────────
  const filteredCards = reviewerId
    ? flashcards.filter((f) => f.reviewerId === reviewerId)
    : flashcards;

  const selectedReviewer = reviewerId
    ? reviewers.find((r) => r.id === reviewerId)
    : null;

  // ── Session logic ───────────────────────────────────────────────────────────
  const session = useFlashcardSession(filteredCards);

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (filteredCards.length === 0) {
    return (
      <ScreenContainer safe>
        <View style={styles.centeredState}>
          <AppText style={styles.stateEmoji}>
            <Ionicons name="layers" size={52} color={colors.text.tertiary} />
          </AppText>
          <AppText variant="subheading" align="center" style={styles.stateTitle}>
            No Flashcards Yet
          </AppText>
          <AppText
            variant="body"
            color={colors.text.secondary}
            align="center"
            style={styles.stateDesc}
          >
            {reviewerId
              ? "This reviewer doesn't have any flashcards yet. Try regenerating it."
              : "Generate an AI Reviewer first to create a study deck!"}
          </AppText>
          <Button
            label="Go to Reviewers"
            onPress={() => router.push("/(tabs)/reviewers")}
          />
        </View>
      </ScreenContainer>
    );
  }

  // ── Session complete state ───────────────────────────────────────────────────
  if (session.isComplete) {
    return (
      <ScreenContainer safe style={styles.completeBg}>
        <SessionComplete
          totalCards={session.totalCards}
          masteredCount={session.masteredCount}
          reviewCount={session.reviewCount}
          accuracy={session.accuracy}
          onStudyAgain={session.reset}
          onGoHome={() => router.replace("/(tabs)")}
        />
      </ScreenContainer>
    );
  }

  // ── Active session ───────────────────────────────────────────────────────────
  const deckTitle = selectedReviewer
    ? selectedReviewer.title.replace(/\[[^\]]+\]\s*/g, "")
    : "Study Flashcards";

  return (
    <View style={styles.root}>
      {/* ── Sticky header ─────────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, SPACING.lg) + SPACING.md }]}>
        <AppText variant="subheading" numberOfLines={1} style={styles.headerTitle}>
          {deckTitle}
        </AppText>
      </View>

      {/* ── Progress bar with live counters ───────────────────────────────── */}
      <StudyProgressBar
        current={session.currentIndex}
        total={session.totalCards}
        masteredCount={session.masteredCount}
        reviewCount={session.reviewCount}
      />

      {/* ── Card viewport ─────────────────────────────────────────────────── */}
      <View style={styles.cardViewport}>
        {session.currentCard && (
          <FlashCard
            front={session.currentCard.question}
            back={session.currentCard.answer}
            isFlipped={session.isFlipped}
            onFlip={session.flip}
          />
        )}
      </View>

      {/* ── Navigation: prev / next ────────────────────────────────────────── */}
      <View style={styles.navRow}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            session.previous();
          }}
          style={[styles.navBtn, session.currentIndex === 0 && styles.navBtnDisabled]}
          disabled={session.currentIndex === 0}
          activeOpacity={0.7}
        >
          <AppText
            variant="label"
            color={session.currentIndex === 0 ? colors.text.tertiary : colors.primary}
          >
            ← Prev
          </AppText>
        </TouchableOpacity>

        <AppText variant="caption" color={colors.text.tertiary}>
          {session.currentIndex + 1} / {session.totalCards}
        </AppText>

        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            session.advance(false);
          }}
          style={styles.navBtn}
          activeOpacity={0.7}
        >
          <AppText variant="label" color={colors.primary}>
            Skip →
          </AppText>
        </TouchableOpacity>
      </View>

      {/* ── Mastered / Review feedback buttons ────────────────────────────── */}
      <View style={styles.feedbackRow}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            session.advance(false);
          }}
          style={[styles.feedbackBtn, styles.reviewBtn]}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="refresh" size={18} color={colors.error} style={{ marginRight: 6 }} />
            <AppText variant="label" color={colors.error} style={styles.feedbackBtnText}>
              Review Again
            </AppText>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            session.advance(true);
          }}
          style={[styles.feedbackBtn, styles.masteredBtn]}
          activeOpacity={0.8}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} style={{ marginRight: 6 }} />
            <AppText variant="label" color={colors.success} style={styles.feedbackBtnText}>
              Mastered!
            </AppText>
          </View>
        </TouchableOpacity>
      </View>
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
  cardViewport: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    justifyContent: "center",
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  navBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  navBtnDisabled: {
    opacity: 0.35,
  },
  feedbackRow: {
    flexDirection: "row",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxxl,
    gap: SPACING.md,
  },
  feedbackBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  reviewBtn: {
    backgroundColor: "#FFF5F5",
    borderColor: "rgba(239,68,68,0.25)",
  },
  masteredBtn: {
    backgroundColor: "#ECFDF5",
    borderColor: "rgba(16,185,129,0.25)",
  },
  feedbackBtnText: {
    fontWeight: "700",
  },
  // Empty / complete shared states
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
