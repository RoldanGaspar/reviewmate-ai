import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { AppText } from "../../../components/AppText";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { useAppStore } from "../../../store/app.store";
import { documentDbService } from "../services/documentDbService";
import {
  deleteDocumentFromStorage,
  StoredDocumentMetadata,
} from "../services/documentStorageService";
import { DocumentListItem } from "../components";

export function DocumentHistoryScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { user } = useAppStore();
  const [documents, setDocuments] = useState<StoredDocumentMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
  }, [user]);

  const loadDocuments = async () => {
    if (!user) {
      setDocuments([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const docs = await documentDbService.fetchUserDocuments(user.id);
      setDocuments(docs);
    } catch (err: any) {
      console.error("[DocumentHistoryScreen] Failed to load documents:", err);
      Alert.alert("Error", "Failed to load documents. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDocument = async (document: StoredDocumentMetadata) => {
    Alert.alert(
      "Delete Document",
      `Are you sure you want to delete "${document.originalName}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(document.id);
              
              // Delete from storage
              await deleteDocumentFromStorage(document.storagePath);
              
              // Delete metadata from database
              await documentDbService.deleteDocumentMetadataById(document.id);
              
              // Refresh list
              await loadDocuments();
              
              Alert.alert("Success", "Document deleted successfully.");
            } catch (err: any) {
              console.error("[DocumentHistoryScreen] Failed to delete document:", err);
              Alert.alert("Error", "Failed to delete document. Please try again.");
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <AppText style={styles.emptyIcon}>📄</AppText>
      <AppText variant="subheading" style={styles.emptyTitle}>
        No Documents Yet
      </AppText>
      <AppText variant="body" color={colors.text.secondary} align="center" style={styles.emptyText}>
        Upload your first document to get started. Supported formats include PDF, Word, PowerPoint, Text, and Markdown files.
      </AppText>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => router.back()}
      >
        <AppText variant="label" color={colors.primary}>
          Upload a Document
        </AppText>
      </TouchableOpacity>
    </View>
  );

  const renderDocumentItem = ({ item }: { item: StoredDocumentMetadata }) => (
    <DocumentListItem
      document={item}
      onDelete={() => handleDeleteDocument(item)}
      isDeleting={deletingId === item.id}
    />
  );

  if (isLoading) {
    return (
      <ScreenContainer safe>
        <View style={styles.loadingContainer}>
          <AppText variant="body" color={colors.text.secondary}>
            Loading documents...
          </AppText>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable safe>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          Document History
        </AppText>
        <AppText variant="body" color={colors.text.secondary}>
          Manage your uploaded study documents
        </AppText>
      </View>

      {documents.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={documents}
          renderItem={renderDocumentItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  title: {
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  emptyButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: "rgba(59, 130, 246, 0.05)",
  },
});
