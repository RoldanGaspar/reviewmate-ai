import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { SPACING } from "../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../constants/colors";
import { AppText } from "../../components/AppText";
import { ScreenContainer } from "../../components/ScreenContainer";
import { useAppStore } from "../../store/app.store";
import { noteService } from "../../services/noteService";

export default function NotesListScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { user, notes, setNotes } = useAppStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, [user]);

  const fetchNotes = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const data = await noteService.getNotes(user.id);
      setNotes(data);
    } catch (error: any) {
      console.error("[NotesList] Error fetching notes:", error);
      Alert.alert("Error", "Failed to load notes. Please pull to refresh.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNote = () => {
    router.push({ pathname: "/notes/[id]", params: { id: "new" } });
  };

  const handleEditNote = (id: string) => {
    router.push({ pathname: "/notes/[id]", params: { id } });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <AppText style={styles.emptyIcon}>📝</AppText>
      <AppText variant="title" style={styles.emptyTitle}>
        No Notes Yet
      </AppText>
      <AppText
        variant="body"
        color={colors.text.secondary}
        style={styles.emptySubtitle}
        align="center"
      >
        Create your first study note to start building your knowledge base.
      </AppText>
      <TouchableOpacity
        style={styles.createBtn}
        onPress={handleCreateNote}
        activeOpacity={0.8}
      >
        <AppText style={styles.createBtnText}>+ Create Note</AppText>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScreenContainer scrollable safe style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <AppText color={colors.text.secondary}>← Back</AppText>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <AppText variant="title" style={styles.title}>
            My Notes
          </AppText>
          <TouchableOpacity
            style={styles.addBtnIcon}
            onPress={handleCreateNote}
          >
            <AppText style={styles.addBtnText}>+</AppText>
          </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : notes.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id.toString()}
          scrollEnabled={false} // since it's wrapped in a scrollable ScreenContainer
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.noteCard}
              onPress={() => handleEditNote(item.id as string)}
              activeOpacity={0.7}
            >
              <AppText variant="subtitle" style={styles.noteTitle} numberOfLines={1}>
                {item.title}
              </AppText>
              <AppText
                variant="caption"
                color={colors.text.tertiary}
                numberOfLines={2}
                style={styles.notePreview}
              >
                {item.content}
              </AppText>
              <AppText variant="caption" color={colors.text.tertiary}>
                {new Date(item.updatedAt!).toLocaleDateString()}
              </AppText>
            </TouchableOpacity>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  header: {
    marginBottom: SPACING.xl,
  },
  backBtn: {
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontWeight: "800",
    color: colors.text.primary,
  },
  addBtnIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    color: colors.text.inverse,
    fontSize: 24,
    fontWeight: "600",
    marginTop: -2,
  },
  loadingContainer: {
    paddingVertical: SPACING.xxl,
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontWeight: "700",
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    marginBottom: SPACING.xl,
    lineHeight: 22,
  },
  createBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  createBtnText: {
    color: colors.text.inverse,
    fontWeight: "700",
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: SPACING.xxl,
  },
  noteCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteTitle: {
    fontWeight: "700",
    marginBottom: SPACING.xs,
    color: colors.text.primary,
  },
  notePreview: {
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
});
