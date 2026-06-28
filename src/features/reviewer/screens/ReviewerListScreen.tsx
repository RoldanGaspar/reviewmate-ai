import React, { useState, useCallback, useEffect } from "react";
import { ActivityIndicator, FlatList, StyleSheet, TouchableOpacity, View, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../../../store/app.store";
import { useNoteDraftStore } from "../store";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { BlurView } from "expo-blur";
import {
  ReviewerCard,
  ReviewerSearchBar,
  ReviewerEmptyState,
} from "../components";
import { FilterChips } from "../components/FilterChips";

export function ReviewerListScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { reviewers, flashcards, quizzes, deleteReviewer } = useAppStore();
  const {
    savedReviewerIds,
    removeReviewerFromHistory,
    isHistoryLoading,
    historyError,
    loadSavedHistory,
  } = useNoteDraftStore();
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [isGrid, setIsGrid] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(190);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadSavedHistory();
  }, [loadSavedHistory]);

  const savedReviewersList = reviewers.filter((r) =>
    savedReviewerIds.includes(r.id)
  );

  // Extract unique subjects for filter chips
  const subjects = React.useMemo(() => {
    const allSubjects = savedReviewersList.map(r => {
      const match = r.title.match(/\[([^\]]+)\]/);
      return match ? match[1] : "General";
    });
    return Array.from(new Set(allSubjects)).sort();
  }, [savedReviewersList]);

  // ── Navigation handlers ───────────────────────────────────────────────────
  const handleViewReviewer = useCallback(
    (id: string) => {
      router.push({
        pathname: "/(tabs)/reviewers",
        params: { reviewerId: id },
      });
    },
    [router]
  );

  const handleCreateReviewer = useCallback(() => {
    router.push({
      pathname: "/(tabs)/reviewers",
      params: { forceCreate: "true" },
    });
  }, [router]);

  // ── Filter reviewers by search query & subject ───────────────────────────
  const filteredReviewers = savedReviewersList.filter(
    (r) => {
      const matchSubject = r.title.match(/\[([^\]]+)\]/);
      const subject = matchSubject ? matchSubject[1] : "General";
      const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
        (r.summary && r.summary.toLowerCase().includes(search.toLowerCase()));
      const matchesSubject = selectedSubject ? subject === selectedSubject : true;
      return matchesSearch && matchesSubject;
    }
  );

  // ── Helper: count associated assets ──────────────────────────────────────
  const getFlashcardCount = (reviewerId: string) =>
    flashcards.filter((f) => f.reviewerId === reviewerId).length;

  const hasQuiz = (reviewerId: string) =>
    quizzes.some((q) => q.reviewerId === reviewerId);

  // ── Render Loading & Error States ─────────────────────────────────────────
  if (isHistoryLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText variant="subheading" style={styles.loadingTitle} align="center">
          Loading Saved Reviewers...
        </AppText>
        <AppText variant="body" color={colors.text.secondary} align="center">
          Retrieving study packs from cloud storage
        </AppText>
      </View>
    );
  }

  if (historyError) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={colors.error} />
        <AppText variant="subheading" color={colors.error} align="center" style={styles.errorTitle}>
          Error Loading History
        </AppText>
        <AppText variant="body" color={colors.text.secondary} align="center">
          {historyError}
        </AppText>
        <TouchableOpacity style={styles.retryBtn} onPress={loadSavedHistory} activeOpacity={0.7}>
          <Ionicons name="refresh" size={16} color={colors.primary} style={{ marginRight: 6 }} />
          <AppText variant="label" color={colors.primary}>Retry</AppText>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>
      {/* ── Sticky header (Glassmorphic) ─────────────────────────────────── */}
      <View style={styles.headerContainer}>
        <BlurView 
          intensity={80} 
          tint={colors.text.primary === "#FFFFFF" ? "dark" : "light"}
          style={[styles.headerBlur, { paddingTop: Math.max(insets.top, SPACING.lg) + SPACING.md }]}
          onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
        >
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <AppText variant="subtitle" style={styles.headerTitle}>
                My Library
              </AppText>
              {savedReviewersList.length > 0 && (
                <AppText variant="caption" color={colors.text.tertiary}>
                  {savedReviewersList.length} saved reviewers
                </AppText>
              )}
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => {
                  if (isSearchVisible) {
                    setSearch("");
                  }
                  setIsSearchVisible(!isSearchVisible);
                }}
                style={styles.iconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name={isSearchVisible ? "close" : "search"} size={20} color={colors.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setIsGrid(!isGrid)}
                style={styles.iconBtn}
                activeOpacity={0.7}
              >
                <Ionicons name={isGrid ? "list" : "grid"} size={20} color={colors.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateReviewer}
                style={styles.newBtn}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={18} color={colors.text.inverse} style={{ marginRight: 4 }} />
                <AppText variant="label" color={colors.text.inverse} style={styles.newBtnText}>
                  New
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Search bar & Filters ──────────────────────────────────────── */}
          {isSearchVisible && (
            <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.md }}>
              <ReviewerSearchBar
                value={search}
                onChangeText={setSearch}
                resultCount={filteredReviewers.length}
              />
            </View>
          )}
          <FilterChips 
            subjects={subjects}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
          />
        </BlurView>
      </View>

      {/* ── Reviewer FlatList ────────────────────────────────────────────── */}
      <FlatList
        key={isGrid ? "grid" : "list"}
        data={filteredReviewers}
        numColumns={isGrid ? 2 : 1}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={isGrid ? styles.columnWrapper : undefined}
        contentContainerStyle={[
          styles.listContent, 
          // dynamic padding based on header height
          { paddingTop: headerHeight + SPACING.lg }
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ReviewerCard
            id={item.id}
            title={item.title}
            content={item.summary || ""}
            createdAt={item.createdAt}
            flashcardCount={getFlashcardCount(item.id)}
            hasQuiz={hasQuiz(item.id)}
            isGrid={isGrid}
            onPress={() => handleViewReviewer(item.id)}
            onDelete={() => {
              Alert.alert(
                "🗑️ Delete Reviewer",
                "Are you sure you want to permanently delete this reviewer? This action cannot be undone.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await removeReviewerFromHistory(item.id);
                        deleteReviewer(item.id);
                      } catch (err: any) {
                        Alert.alert(
                          "❌ Delete Failed",
                          err?.message || "Failed to remove reviewer."
                        );
                      }
                    },
                  },
                ]
              );
            }}
          />
        )}
        ListEmptyComponent={
          <ReviewerEmptyState
            isFiltered={search.length > 0}
            onCreateReviewer={handleCreateReviewer}
          />
        }
      />
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerBlur: {
    paddingBottom: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  headerLeft: {
    gap: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontWeight: "800",
    color: colors.text.primary,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  newBtnText: {
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.massive,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: SPACING.md,
    justifyContent: "space-between",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.gray[50],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxxl,
    gap: SPACING.sm,
  },
  loadingTitle: {
    fontWeight: "800",
    color: colors.text.primary,
    marginTop: SPACING.md,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.gray[50],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxxl,
    gap: SPACING.sm,
  },
  errorTitle: {
    fontWeight: "800",
    color: colors.error,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
});

