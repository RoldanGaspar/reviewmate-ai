import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SPACING } from "../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../constants/colors";
import { AppText } from "../../components/AppText";
import { ScreenContainer } from "../../components/ScreenContainer";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { useAppStore } from "../../store/app.store";
import { noteService } from "../../services/noteService";

export default function NoteEditorScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, notes, addNote, updateNote, deleteNote } = useAppStore();

  const isNew = id === "new";
  const existingNote = isNew ? null : notes.find((n) => n.id === id);

  const [title, setTitle] = useState(existingNote?.title || "");
  const [content, setContent] = useState(existingNote?.content || "");
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If editing an existing note that isn't in Zustand yet, we could fetch it.
  // But for MVP, we assume notes are loaded in the list screen.

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Please enter a title");
      return;
    }
    if (!content.trim()) {
      setError("Please enter some content");
      return;
    }
    if (!user) {
      setError("You must be logged in to save a note");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      if (isNew) {
        const newNote = await noteService.createNote(user.id, title, content);
        addNote(newNote);
      } else {
        const updated = await noteService.updateNote(id as string, title, content);
        updateNote(id as string, { title: updated.title, content: updated.content });
      }

      router.back();
    } catch (err: any) {
      console.error("[NoteEditor] Save failed:", err);
      setError(err?.message || "Failed to save note");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isNew) return;

    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setIsDeleting(true);
            await noteService.deleteNote(id as string);
            deleteNote(id as string);
            router.back();
          } catch (err: any) {
            console.error("[NoteEditor] Delete failed:", err);
            Alert.alert("Error", "Failed to delete note");
            setIsDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable safe keyboardAvoiding style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <AppText color={colors.text.secondary}>← Back</AppText>
        </TouchableOpacity>
        {!isNew && (
          <TouchableOpacity onPress={handleDelete} disabled={isDeleting}>
            {isDeleting ? (
              <ActivityIndicator size="small" color={colors.error} />
            ) : (
              <AppText color={colors.error} style={styles.deleteText}>
                Delete
              </AppText>
            )}
          </TouchableOpacity>
        )}
      </View>

      <AppText variant="title" style={styles.title}>
        {isNew ? "Create Note" : "Edit Note"}
      </AppText>

      <View style={styles.form}>
        <Input
          label="Title"
          placeholder="e.g. Chapter 1 Summary"
          value={title}
          onChangeText={(val) => {
            setTitle(val);
            if (error) setError(null);
          }}
        />

        <AppText variant="label" color={colors.text.secondary} style={styles.label}>
          Content
        </AppText>
        <TextInput
          style={styles.textArea}
          multiline
          placeholder="Type your notes here..."
          placeholderTextColor={colors.text.tertiary}
          textAlignVertical="top"
          value={content}
          onChangeText={(val) => {
            setContent(val);
            if (error) setError(null);
          }}
        />

        {error && (
          <AppText variant="caption" color={colors.error} style={styles.errorText}>
            {error}
          </AppText>
        )}

        <View style={styles.actions}>
          <Button
            label={isSaving ? "Saving..." : "Save Note"}
            onPress={handleSave}
            disabled={isSaving}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  backBtn: {
    paddingVertical: SPACING.xs,
  },
  deleteText: {
    fontWeight: "600",
  },
  title: {
    fontWeight: "800",
    marginBottom: SPACING.xl,
    color: colors.text.primary,
  },
  form: {
    flex: 1,
  },
  label: {
    fontWeight: "700",
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },
  textArea: {
    height: 300,
    backgroundColor: colors.gray[50],
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: SPACING.md,
    color: colors.text.primary,
    fontSize: 16,
    lineHeight: 24,
  },
  errorText: {
    marginTop: SPACING.sm,
    fontWeight: "500",
    textAlign: "center",
  },
  actions: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
});
