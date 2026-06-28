import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useAppStore } from "../../../store/app.store";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { useNoteDraftStore } from "../store";
import { AppText } from "../../../components/AppText";
import { pdfService } from "../services";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import {
  ReviewerHeader,
  ReviewerSection,
  BulletList,
  FlashcardPreviewStrip,
  QuizPreviewStrip,
} from "../components";

interface ReviewerDetailScreenProps {
  reviewerId: string;
  onBack: () => void;
}

type TabKey = "summary" | "concepts" | "terms" | "flashcards" | "quiz";

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "summary", label: "Summary", icon: "document-text" },
  { key: "concepts", label: "Concepts", icon: "bulb" },
  { key: "terms", label: "Terms", icon: "book" },
  { key: "flashcards", label: "Flashcards", icon: "layers" },
  { key: "quiz", label: "Quiz", icon: "school" },
];

export function ReviewerDetailScreen({
  reviewerId,
  onBack,
}: ReviewerDetailScreenProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  let tabBarHeight = 0;
  try {
    tabBarHeight = useBottomTabBarHeight();
  } catch (e) {
    tabBarHeight = insets.bottom;
  }

  const { reviewers, flashcards, quizzes } = useAppStore();
  const { savedReviewerIds, saveReviewerToHistory } = useNoteDraftStore();

  const reviewer = reviewers.find((r) => r.id === reviewerId);
  const reviewerCards = flashcards.filter((f) => f.reviewerId === reviewerId);
  const reviewerQuiz = quizzes.find((q) => q.reviewerId === reviewerId);

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("summary");
  const [headerHeight, setHeaderHeight] = useState(Platform.OS === "ios" ? 120 : 100);

  const isSaved = savedReviewerIds.includes(reviewerId);

  if (!reviewer) {
    return (
      <ScreenContainer safe>
        <View style={styles.centeredError}>
          <AppText style={styles.errorEmoji}>
            <Ionicons name="search" size={48} color={colors.text.tertiary} />
          </AppText>
          <AppText variant="subheading" align="center" style={styles.errorTitle}>
            Reviewer Not Found
          </AppText>
          <AppText variant="body" color={colors.text.secondary} align="center">
            This reviewer may have been deleted or hasn't loaded yet.
          </AppText>
          <TouchableOpacity style={styles.backFromError} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onBack();
          }} activeOpacity={0.7}>
            <AppText variant="label" color={colors.primary}>← Back to List</AppText>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const summary = reviewer.summary || "";
  const keyConcepts = Array.isArray(reviewer.keyConcepts) ? reviewer.keyConcepts : [];
  const importantTerms = Array.isArray(reviewer.importantTerms) ? reviewer.importantTerms : [];
  const subject = reviewer.title.match(/\[([^\]]+)\]/)?.[1] ?? "General";
  const quizQuestions = reviewerQuiz?.questions ?? [];
  const isFallback = summary.includes("<!-- mock_fallback -->");

  const handleStudyFlashcards = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/flashcards?reviewerId=${reviewerId}`);
  };

  const handleStartQuiz = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/quiz?reviewerId=${reviewerId}`);
  };

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isSaved) return;
    setSaving(true);
    try {
      await saveReviewerToHistory(reviewerId);
      Alert.alert("✅ Saved", "Your reviewer has been saved to your library history!");
    } catch (err: any) {
      Alert.alert(
        "❌ Save Failed",
        err?.message || "An unexpected error occurred while saving."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExporting(true);
    try {
      const success = await pdfService.exportToPdf(
        reviewer,
        reviewerCards,
        reviewerQuiz
      );
      if (success) {
        Alert.alert(
          "📄 Export PDF",
          "Reviewer study pack has been exported to PDF successfully!",
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "⚠️ Export Failed",
          "Could not generate PDF at this time. Please try again."
        );
      }
    } catch (err: any) {
      Alert.alert(
        "❌ Export Error",
        err?.message || "An unexpected error occurred during PDF export."
      );
    } finally {
      setExporting(false);
    }
  };

  const renderFormattedSummary = (rawText: string) => {
    if (!rawText) return null;
    const lines = rawText.split('\n');
    return lines.map((line, lineIndex) => {
      if (!line.trim()) return <View key={`space-${lineIndex}`} style={{height: 8}} />;
      const parts = line.split(/\*\*([^*]+)\*\*/g);
      return (
        <AppText key={lineIndex} variant="body" color={colors.text.primary} style={styles.summaryText}>
          {parts.map((part, index) => {
            const isBold = index % 2 === 1;
            return (
              <AppText
                key={index}
                style={isBold ? { fontWeight: "700" } : undefined}
              >
                {part}
              </AppText>
            );
          })}
        </AppText>
      );
    });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "summary":
        return (
          <ReviewerSection iconName="document-text-outline" title="Summary" accentColor={colors.primary}>
            <View style={styles.summaryContainer}>
              {renderFormattedSummary(summary) || <AppText variant="body" color={colors.text.primary}>No summary generated yet.</AppText>}
            </View>
          </ReviewerSection>
        );
      case "concepts":
        return (
          <ReviewerSection iconName="bulb-outline" title="Key Concepts" accentColor={colors.warning}>
            {keyConcepts.length > 0 ? (
              <BulletList items={keyConcepts} bulletColor={colors.warning} />
            ) : (
              <AppText variant="body" color={colors.text.secondary}>
                Key concepts will appear here once generated.
              </AppText>
            )}
          </ReviewerSection>
        );
      case "terms":
        return (
          <ReviewerSection iconName="book-outline" title="Important Terms" accentColor={colors.secondary}>
            {importantTerms.length > 0 ? (
              <View style={styles.termsContainer}>
                {importantTerms.map((item, i) => (
                  <View key={i} style={styles.termRow}>
                    <AppText variant="body" style={styles.termLabel} numberOfLines={2}>
                      {item.term}
                    </AppText>
                    {item.definition ? (
                      <AppText variant="body" color={colors.text.secondary} style={styles.termDef}>
                        {item.definition.replace(/^[:\-]\s*/, '')}
                      </AppText>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : (
              <AppText variant="body" color={colors.text.secondary}>
                Important terms will appear here once generated.
              </AppText>
            )}
          </ReviewerSection>
        );
      case "flashcards":
        return (
          <ReviewerSection iconName="layers-outline" title={`Flashcards (${reviewerCards.length})`} accentColor={colors.secondary}>
            {reviewerCards.length > 0 ? (
              <FlashcardPreviewStrip
                cards={reviewerCards.map((card) => ({
                  id: card.id,
                  front: card.question,
                  back: card.answer,
                }))}
                totalCount={reviewerCards.length}
                onStudyAll={handleStudyFlashcards}
              />
            ) : (
              <AppText variant="body" color={colors.text.secondary}>
                No flashcards generated for this reviewer yet.
              </AppText>
            )}
          </ReviewerSection>
        );
      case "quiz":
        return (
          <ReviewerSection iconName="school-outline" title={`Practice Quiz (${quizQuestions.length} Questions)`} accentColor={colors.success}>
            {quizQuestions.length > 0 ? (
              <QuizPreviewStrip
                questions={quizQuestions}
                totalCount={quizQuestions.length}
                onStartQuiz={handleStartQuiz}
              />
            ) : (
              <AppText variant="body" color={colors.text.secondary}>
                No quiz generated for this reviewer yet.
              </AppText>
            )}
          </ReviewerSection>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.root}>
      {/* Sticky top header */}
      <ReviewerHeader
        title={reviewer.title}
        subject={subject}
        createdAt={reviewer.createdAt}
        onBack={onBack}
        onLayout={(e) => {
          const { height } = e.nativeEvent.layout;
          if (height > 0) setHeaderHeight(height);
        }}
      />

      {/* Tab Bar */}
      <View style={[styles.tabBarContainer, { top: headerHeight }]}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab(tab.key);
                }}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={isActive ? tab.icon : `${tab.icon}-outline` as any} 
                  size={16} 
                  color={isActive ? colors.primary : colors.text.secondary} 
                  style={{ marginRight: 6 }} 
                />
                <AppText
                  variant="caption"
                  color={isActive ? colors.primary : colors.text.secondary}
                  style={isActive ? styles.tabTextActive : styles.tabText}
                >
                  {tab.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content Area */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingTop: headerHeight + 50 }]}
        showsVerticalScrollIndicator={false}
      >
        {__DEV__ && isFallback && (
          <View style={styles.fallbackBadge}>
            <AppText variant="caption" color="#D97706" style={styles.fallbackText}>
              ⚠️ Running on Local Mock Fallback (Development Mode)
            </AppText>
          </View>
        )}

        {renderTabContent()}

        <View style={styles.bottomPad} />
      </ScrollView>

      {/* Sticky Action Footer */}
      <BlurView intensity={Platform.OS === "ios" ? 80 : 100} tint="light" style={[styles.footer, { bottom: tabBarHeight, paddingBottom: SPACING.md }]}>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.saveBtn, isSaved && styles.savedBtn]}
            onPress={handleSave}
            activeOpacity={0.8}
            disabled={saving || isSaved}
          >
            <Ionicons name={isSaved ? "checkmark-circle" : "bookmark"} size={18} color={isSaved ? colors.primary : colors.text.inverse} style={{ marginRight: 8 }} />
            <AppText variant="label" color={isSaved ? colors.primary : colors.text.inverse} style={styles.actionBtnText}>
              {saving ? "Saving..." : isSaved ? "Saved" : "Save Reviewer"}
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.exportBtn]}
            onPress={handleExportPDF}
            activeOpacity={0.8}
            disabled={exporting}
          >
            <Ionicons name="document" size={18} color={colors.primary} style={{ marginRight: 8 }} />
            <AppText variant="label" color={colors.primary} style={styles.exportBtnText}>
              {exporting ? "PDF..." : "Export"}
            </AppText>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  tabBarContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "rgba(249, 250, 251, 0.95)",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: SPACING.sm,
  },
  tabScrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabBtnActive: {
    backgroundColor: "rgba(59, 130, 246, 0.08)",
    borderColor: colors.primary,
  },
  tabText: {
    fontWeight: "600",
  },
  tabTextActive: {
    fontWeight: "700",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.massive * 2, // space for sticky footer
  },
  fallbackBadge: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
    borderWidth: 1,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    alignItems: "center",
  },
  fallbackText: {
    fontWeight: "700",
  },
  summaryContainer: {
    gap: 4,
  },
  summaryText: {
    lineHeight: 24,
  },
  termsContainer: {
    gap: SPACING.md,
  },
  termRow: {
    backgroundColor: "rgba(139, 92, 246, 0.03)",
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
    borderRadius: 8,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  termLabel: {
    fontWeight: "700",
    color: colors.secondary,
  },
  termDef: {
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    backgroundColor: Platform.OS === "ios" ? "rgba(255, 255, 255, 0.75)" : "#FFFFFF",
    borderTopWidth: 1,
    borderColor: colors.border,
    zIndex: 20,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  actionBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  saveBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  savedBtn: {
    backgroundColor: colors.gray[100],
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  exportBtn: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  actionBtnText: {
    fontWeight: "700",
  },
  exportBtnText: {
    fontWeight: "700",
  },
  centeredError: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxxl,
    gap: SPACING.md,
  },
  errorEmoji: {
    fontSize: 48,
  },
  errorTitle: {
    fontWeight: "800",
    color: colors.text.primary,
  },
  backFromError: {
    marginTop: SPACING.md,
  },
  bottomPad: {
    height: SPACING.xxl,
  },
});

