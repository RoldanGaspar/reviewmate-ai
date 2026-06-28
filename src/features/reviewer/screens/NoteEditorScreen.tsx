import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { TYPOGRAPHY } from "../../../constants/typography";
import { Button } from "../../../components/Button";
import { Input } from "../../../components/Input";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { ReviewerFormErrors } from "../types";
import { useNoteDraftStore } from "../store";
import { useAppStore } from "../../../store/app.store";
import {
  pickDocument,
  extractTextFromDocument,
  SelectedDocument,
} from "../services/documentService";
import {
  uploadDocumentToStorage,
  StoredDocumentMetadata,
} from "../services/documentStorageService";
import { documentDbService } from "../services/documentDbService";
import { DocumentPreviewCard } from "../components/DocumentPreviewCard";
import { ProcessingOverlay } from "../../../components/ProcessingOverlay";

interface NoteEditorScreenProps {
  onGenerationComplete: (reviewerId: string) => void;
  onCancel: () => void;
}

const TOPICS = ["Technology", "Science", "Business", "History", "General"];

const AI_STEPS = [
  { icon: "cloud-upload", label: "Connecting to AI service..." },
  { icon: "analytics", label: "Analyzing your study notes..." },
  { icon: "document-text", label: "Generating structured overview..." },
  { icon: "layers", label: "Building flashcard deck..." },
  { icon: "school", label: "Crafting practice quiz..." },
];

export function NoteEditorScreen({
  onGenerationComplete,
  onCancel,
}: NoteEditorScreenProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const {
    draft,
    updateField,
    clearDraft,
    isGenerating,
    error: generationError,
    generateReviewer,
    processingState,
    cancelGeneration,
    retryGeneration,
  } = useNoteDraftStore();
  const { title, selectedTopic, content } = draft;
  const { user } = useAppStore();

  // Input method selection state
  const [inputType, setInputType] = useState<"text" | "document">("text");
  const [selectedDoc, setSelectedDoc] = useState<SelectedDocument | null>(null);
  
  // Double-tap prevention
  const [isGeneratingButtonDisabled, setIsGeneratingButtonDisabled] = useState(false);

  // Extraction states
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [extractedLength, setExtractedLength] = useState(0);
  const [isPlaceholder, setIsPlaceholder] = useState(false);

  // Upload states
  type UploadStatus = "local-only" | "uploading" | "uploaded" | "upload-failed";
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("local-only");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [storedMetadata, setStoredMetadata] = useState<StoredDocumentMetadata | null>(null);

  // Validation states
  const [errors, setErrors] = useState<ReviewerFormErrors>({});

  // Form Reset handler
  const handleClear = () => {
    clearDraft();
    setErrors({});
    setSelectedDoc(null);
    setIsExtracting(false);
    setExtractionError(null);
    setExtractedLength(0);
    setIsPlaceholder(false);
    setUploadStatus("local-only");
    setUploadError(null);
    setStoredMetadata(null);
  };

  const handlePickDocument = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const doc = await pickDocument();
      if (doc) {
        setSelectedDoc(doc);
        setErrors((prev) => ({ ...prev, content: undefined }));
        setExtractionError(null);
        setUploadStatus("local-only");
        setUploadError(null);
        setStoredMetadata(null);
        
        // Propose title based on filename if title is empty
        if (!title.trim()) {
          const cleanName = doc.name.replace(/\.[^/.]+$/, "").replace(/[_\-]/g, " ");
          updateField("title", cleanName);
          setErrors((prev) => ({ ...prev, title: undefined }));
        }

        // Extract text immediately after file selection
        setIsExtracting(true);
        try {
          const extractedText = await extractTextFromDocument(doc);
          updateField("content", extractedText);
          setExtractedLength(extractedText.length);
          
          // Check if extraction returned a placeholder (unsupported file type)
          const isTextFile =
            doc.name.endsWith(".txt") ||
            doc.name.endsWith(".md") ||
            doc.mimeType === "text/plain" ||
            doc.mimeType === "text/markdown";
          setIsPlaceholder(!isTextFile);

          // Upload to Supabase Storage if user is logged in
          if (user) {
            setUploadStatus("uploading");
            try {
              const uploadResult = await uploadDocumentToStorage(
                user.id,
                doc.uri,
                doc.name,
                doc.mimeType,
                doc.size
              );

              // Prepare metadata with extraction info
              const metadata: StoredDocumentMetadata = {
                ...uploadResult.metadata,
                extractedTextLength: extractedText.length,
                isPlaceholderExtraction: !isTextFile,
              };

              // Save metadata to database (placeholder for now)
              await documentDbService.saveDocumentMetadata(metadata);

              setStoredMetadata(metadata);
              setUploadStatus("uploaded");
              updateField("storagePath", uploadResult.metadata.storagePath);
            } catch (uploadErr: any) {
              console.error("[NoteEditorScreen] Upload failed:", uploadErr);
              setUploadError(uploadErr?.message || "Failed to upload document to cloud");
              setUploadStatus("upload-failed");
              // User can still generate from extracted text even if upload fails
            }
          } else {
            // User not logged in - keep as local-only
            setUploadStatus("local-only");
          }
        } catch (err: any) {
          setExtractionError(err?.message || "Failed to extract text from document");
          setExtractedLength(0);
          setIsPlaceholder(false);
        } finally {
          setIsExtracting(false);
        }
      }
    } catch (err: any) {
      Alert.alert("⚠️ File Picker Error", err?.message || "Failed to pick file.");
    }
  };

  const handleGenerate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Prevent double-tap
    if (isGenerating || isGeneratingButtonDisabled) {
      return;
    }

    const newErrors: ReviewerFormErrors = {};

    if (!title.trim()) {
      newErrors.title = "Reviewer Title is required";
    }

    if (inputType === "text") {
      if (!content.trim()) {
        newErrors.content = "Note content or study text is required";
      } else if (content.trim().length < 50) {
        newErrors.content = "Please enter at least 50 characters to generate an effective reviewer.";
      }
    } else {
      if (!selectedDoc) {
        newErrors.content = "Please select a study document to upload";
      } else if (extractionError) {
        newErrors.content = extractionError;
      } else if (!content.trim()) {
        newErrors.content = "Document content is empty. Please try selecting the file again.";
      } else if (content.trim().length < 50) {
        newErrors.content = "Extracted content is too short. Please select a file with more text content.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsGeneratingButtonDisabled(true);

    const reviewerId = await generateReviewer();
    setIsGeneratingButtonDisabled(false);
    
    if (reviewerId) {
      onGenerationComplete(reviewerId);
    }
  };

  if (isGenerating || processingState) {
    const displayState = processingState || {
      status: "processing",
      progress: 0,
      currentStep: "Starting...",
      error: undefined,
      canCancel: true,
      canRetry: false,
    };

    return (
      <ProcessingOverlay
        state={displayState}
        onCancel={cancelGeneration}
        onRetry={retryGeneration}
        title="AI Study Generator"
        steps={AI_STEPS}
      />
    );
  }

  return (
    <ScreenContainer scrollable={false} safe keyboardAvoiding>
      <View style={{ flex: 1 }}>
      <ScrollView 
        contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.headerIconBox, { backgroundColor: `${colors.primary}15` }]}>
              <Ionicons name="sparkles" size={24} color={colors.primary} />
            </View>
            <View style={{ flexShrink: 1, paddingRight: SPACING.sm }}>
              <AppText variant="heading" style={styles.title} numberOfLines={1}>
                AI Generator
              </AppText>
              <AppText variant="caption" color={colors.text.secondary}>
                Upload notes to build study packs
              </AppText>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
        </View>

      <Card style={styles.card} padding={0}>
        <Input
          label="Reviewer Title"
          placeholder="e.g. Intro to Quantum Computing"
          value={title}
          onChangeText={(text) => {
            updateField("title", text);
            if (errors.title) setErrors({ ...errors, title: undefined });
          }}
          error={errors.title}
        />

        <AppText variant="label" color={colors.text.secondary} style={styles.label}>
          Select Category
        </AppText>
        <View style={styles.topicRow}>
          {TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <TouchableOpacity
                key={topic}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateField("selectedTopic", topic);
                }}
                style={[
                  styles.topicBadge,
                  active && styles.topicBadgeActive,
                ]}
                activeOpacity={0.7}
              >
                <AppText
                  variant="caption"
                  color={active ? colors.primary : colors.text.secondary}
                  style={styles.topicText}
                >
                  {topic}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Input Method Selector */}
        <View style={styles.inputTabRow}>
          <TouchableOpacity
            style={[styles.inputTab, inputType === "text" && styles.inputTabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setInputType("text");
            }}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="document-text-outline" size={16} color={inputType === "text" ? colors.primary : colors.text.secondary} style={{ marginRight: 4 }} />
              <AppText
                variant="caption"
                color={inputType === "text" ? colors.primary : colors.text.secondary}
                style={styles.inputTabText}
              >
                Paste Notes
              </AppText>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.inputTab, inputType === "document" && styles.inputTabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setInputType("document");
            }}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="folder-open-outline" size={16} color={inputType === "document" ? colors.primary : colors.text.secondary} style={{ marginRight: 4 }} />
              <AppText
                variant="caption"
                color={inputType === "document" ? colors.primary : colors.text.secondary}
                style={styles.inputTabText}
              >
                Upload Document
              </AppText>
            </View>
          </TouchableOpacity>
        </View>

        {/* Input Section */}
        {inputType === "text" ? (
          <View style={styles.contentContainer}>
            <View style={styles.contentHeader}>
              <AppText variant="label" color={colors.text.secondary}>
                Raw Note Content
              </AppText>
              <AppText variant="caption" color={colors.text.tertiary}>
                {content.length} characters
              </AppText>
            </View>
            <TextInput
              style={[
                styles.textArea,
                !!errors.content && styles.textAreaError,
              ]}
              multiline
              numberOfLines={8}
              placeholder="Paste your study slides, textbook paragraphs, lecture transcripts, or personal notes here (Minimum 50 characters)..."
              placeholderTextColor={colors.text.tertiary}
              textAlignVertical="top"
              value={content}
              onChangeText={(text) => {
                updateField("content", text);
                if (errors.content) setErrors({ ...errors, content: undefined });
              }}
            />
            {errors.content && (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>
                {errors.content}
              </AppText>
            )}
          </View>
        ) : (
          <View style={styles.contentContainer}>
            <AppText variant="label" color={colors.text.secondary} style={styles.label}>
              Select Study File
            </AppText>
            {selectedDoc ? (
              <DocumentPreviewCard
                document={selectedDoc}
                onRemove={() => setSelectedDoc(null)}
                extractedLength={extractedLength}
                isPlaceholder={isPlaceholder}
                isExtracting={isExtracting}
                extractionError={extractionError}
                uploadStatus={uploadStatus}
                uploadError={uploadError}
              />
            ) : (
              <TouchableOpacity
                style={[
                  styles.uploadPlaceholder,
                  !!errors.content && styles.uploadPlaceholderError,
                ]}
                onPress={handlePickDocument}
                activeOpacity={0.7}
              >
                <Ionicons name="cloud-upload-outline" size={48} color={colors.primary} style={styles.uploadIcon} />
                <AppText variant="body" color={colors.text.primary} style={styles.uploadTitle}>
                  Choose PDF, Word, or Text notes
                </AppText>
                <AppText variant="caption" color={colors.text.tertiary} align="center">
                  Maximum file size: 10MB
                </AppText>
              </TouchableOpacity>
            )}
            {errors.content && (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>
                {errors.content}
              </AppText>
            )}
          </View>
        )}

        {generationError && (
          <AppText variant="caption" color={colors.error} style={styles.generalErrorText}>
            {generationError}
          </AppText>
        )}
      </Card>
      </ScrollView>

      {/* Floating Sticky Footer */}
      <View style={styles.floatingFooter}>
        <Button
          label="Generate Reviewer"
          icon={<Ionicons name="sparkles" size={18} color={colors.text.inverse} style={{ marginRight: 6 }} />}
          onPress={handleGenerate}
        />
      </View>
      </View>
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.heavy,
    color: colors.text.primary,
  },
  card: {
    backgroundColor: "transparent",
    shadowOpacity: 0,
    elevation: 0,
    marginTop: SPACING.md,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    marginBottom: SPACING.sm,
  },
  topicRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
    marginBottom: SPACING.lg,
  },
  topicBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.gray[100],
    marginHorizontal: 4,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: "transparent",
  },
  topicBadgeActive: {
    backgroundColor: "rgba(59, 130, 246, 0.08)",
    borderColor: colors.primary,
  },
  topicText: {
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
  },
  inputTabRow: {
    flexDirection: "row",
    backgroundColor: colors.gray[100],
    borderRadius: 12,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  inputTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  inputTabActive: {
    backgroundColor: colors.surface,
    shadowColor: colors.text.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputTabText: {
    fontWeight: "700",
  },
  contentContainer: {
    marginBottom: SPACING.xl,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  textArea: {
    height: 160,
    backgroundColor: colors.gray[50],
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: SPACING.md,
    color: colors.text.primary,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  textAreaError: {
    borderColor: colors.error,
  },
  errorText: {
    marginTop: 4,
    fontWeight: "500",
  },
  uploadPlaceholder: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: `${colors.primary}50`,
    borderRadius: 16,
    backgroundColor: `${colors.primary}05`,
    paddingVertical: 32,
    paddingHorizontal: SPACING.xl,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
  },
  uploadPlaceholderError: {
    borderColor: colors.error,
    backgroundColor: `${colors.error}05`,
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 4,
  },
  uploadTitle: {
    fontWeight: "700",
    color: colors.primary,
  },
  generalErrorText: {
    marginBottom: SPACING.md,
    fontWeight: "600",
    textAlign: "center",
  },
  floatingFooter: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    // Add enough padding to perfectly clear the absolute Bottom Tab Bar
    paddingBottom: Platform.OS === "ios" ? 96 : 76,
    backgroundColor: "transparent",
  },
});

