import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NoteDraft } from "../types";
import { reviewerDbService, aiService, aiJobService, flashcardDbService, quizDbService } from "../services";
import { useAppStore } from "../../../store/app.store";
import { Reviewer, Flashcard, Quiz } from "../../../types";
import { ProcessingState } from "../services/asyncJobTypes";
import * as dbService from "../../../services/db.service";

const KEYS = {
  SAVED_IDS: "@reviewmate/saved_reviewer_ids",
};

const EMPTY_DRAFT: NoteDraft = {
  title: "",
  selectedTopic: "Technology",
  content: "",
};

// ─── Store ────────────────────────────────────────────────────────────────────

interface NoteDraftState {
  draft: NoteDraft;
  isDirty: boolean;
  isGenerating: boolean;
  error: string | null;
  savedReviewerIds: string[];
  isHistoryLoading: boolean;
  historyError: string | null;
  // Job management state
  currentJobId: string | null;
  processingState: ProcessingState | null;

  /** Update a single field in the draft. */
  updateField: <K extends keyof NoteDraft>(key: K, value: NoteDraft[K]) => void;

  /** Bulk-update multiple fields at once. */
  saveDraft: (partial: Partial<NoteDraft>) => void;

  /** Reset the draft back to its empty default state. */
  clearDraft: () => void;

  /** Triggers mock generation of the reviewer, flashcards, and quiz, then saves them to the app store. */
  generateReviewer: () => Promise<string | null>;

  /** Add a reviewer ID to local history. Prevents duplicates. */
  saveReviewerToHistory: (reviewerId: string) => Promise<void>;

  /** Remove a reviewer ID from local history. */
  removeReviewerFromHistory: (reviewerId: string) => Promise<void>;

  /** Load saved reviewer history and associated entities from AsyncStorage. */
  loadSavedHistory: () => Promise<void>;

  /** Cancel the current AI generation job */
  cancelGeneration: () => boolean;

  /** Retry the failed AI generation */
  retryGeneration: () => Promise<string | null>;

  /** Update processing state from job manager */
  updateProcessingState: (state: ProcessingState) => void;
}

export const useNoteDraftStore = create<NoteDraftState>()((set, get) => ({
  draft: { ...EMPTY_DRAFT },
  isDirty: false,
  isGenerating: false,
  error: null,
  savedReviewerIds: [],
  isHistoryLoading: false,
  historyError: null,
  currentJobId: null,
  processingState: null,

  updateField: (key, value) =>
    set((state) => ({
      draft: { ...state.draft, [key]: value },
      isDirty: true,
    })),

  saveDraft: (partial) =>
    set((state) => ({
      draft: { ...state.draft, ...partial },
      isDirty: true,
    })),

  clearDraft: () =>
    set({
      draft: { ...EMPTY_DRAFT },
      isDirty: false,
      error: null,
    }),

  loadSavedHistory: async () => {
    set({ isHistoryLoading: true, historyError: null });
    
    const user = useAppStore.getState().user;

    // Helper function to merge lists uniquely
    const mergeUnique = <T extends { id: string }>(existing: T[], loaded: T[]) => {
      const map = new Map(existing.map((item) => [item.id, item]));
      loaded.forEach((item) => map.set(item.id, item));
      return Array.from(map.values());
    };

    // 1. Primary Path: Logged-in Supabase Sync
    if (user) {
      try {
        const dbReviewers = await reviewerDbService.fetchReviewers(user.id);
        const dbReviewerIds = dbReviewers.map((r) => r.id);

        set({
          savedReviewerIds: dbReviewerIds,
          isHistoryLoading: false,
          historyError: null,
        });

        // Sync global app state
        const appStore = useAppStore.getState();
        useAppStore.setState({
          reviewers: mergeUnique(appStore.reviewers, dbReviewers),
        });

        // Sync local SQLite cache as fallback
        try {
          await AsyncStorage.setItem(KEYS.SAVED_IDS, JSON.stringify(dbReviewerIds));
          dbReviewers.forEach(r => dbService.saveLocalReviewer(r).catch(console.error));
        } catch (storageErr) {
          console.warn("[NoteDraftStore] SQLite sync warning:", storageErr);
        }
        return;
      } catch (err: any) {
        console.warn("[NoteDraftStore] Supabase history fetch failed. Falling back to local storage.", err);
      }
    }

    // 2. Fallback Path: AsyncStorage Cache / Guest flow
    try {
      const savedIdsStr = await AsyncStorage.getItem(KEYS.SAVED_IDS);
      const savedIds: string[] = savedIdsStr ? JSON.parse(savedIdsStr) : [];

      // Update in-memory stores
      set({ savedReviewerIds: savedIds, isHistoryLoading: false });
    } catch (err: any) {
      set({
        isHistoryLoading: false,
        historyError: err?.message || "Failed to load saved history",
      });
    }
  },

  saveReviewerToHistory: async (reviewerId) => {
    const user = useAppStore.getState().user;
    const { reviewers, flashcards, quizzes } = useAppStore.getState();
    const reviewer = reviewers.find((r) => r.id === reviewerId);

    if (!reviewer) {
      console.error("[NoteDraftStore] Reviewer not found for save:", reviewerId);
      throw new Error("Reviewer not found in local state");
    }

    let finalReviewerId = reviewerId;

    // 1. Primary: Save to Supabase (if logged in)
    if (user) {
      console.log(`[saveReviewerToHistory] Initiating save for Reviewer ID: ${reviewerId}`);
      console.log(`[saveReviewerToHistory] User ID: ${user.id}`);
      
      // Find related entities
      const reviewerFlashcards = flashcards.filter(f => f.reviewerId === reviewerId);
      const reviewerQuiz = quizzes.find(q => q.reviewerId === reviewerId);

      console.log(`[saveReviewerToHistory] Found ${reviewerFlashcards.length} flashcards in store for this reviewer.`);
      console.log(`[saveReviewerToHistory] Found ${reviewerQuiz ? '1' : '0'} quiz in store for this reviewer.`);

      // We remove the try-catch wrapper so that any failure completely aborts the save
      // and bubbles up to the UI.
      
      // Step 1: Save Reviewer
      console.log(`[saveReviewerToHistory] STEP 1: Saving Reviewer...`);
      const savedReviewer = await reviewerDbService.createReviewer(reviewer, user.id);
      console.log(`[saveReviewerToHistory] STEP 1 SUCCESS: Reviewer inserted with DB ID: ${savedReviewer.id}`);
      
      const originalId = reviewer.id;
      finalReviewerId = savedReviewer.id;

      // Step 2: Save Flashcards using the new reviewer_id
      if (reviewerFlashcards.length > 0) {
        console.log(`[saveReviewerToHistory] STEP 2: Saving ${reviewerFlashcards.length} flashcards...`);
        try {
          await flashcardDbService.createFlashcards(reviewerFlashcards, user.id, finalReviewerId);
          console.log(`[saveReviewerToHistory] STEP 2 SUCCESS: Flashcards inserted.`);
        } catch (fErr) {
          console.error(`[saveReviewerToHistory] STEP 2 FAILED: Flashcard insertion error:`, fErr);
          throw fErr;
        }
      } else {
        console.warn(`[saveReviewerToHistory] STEP 2 SKIPPED: No flashcards found in state to save.`);
      }

      // Step 3 & 4: Save Quiz and Quiz Questions using the new reviewer_id
      if (reviewerQuiz) {
        console.log(`[saveReviewerToHistory] STEP 3: Saving quiz with ${reviewerQuiz.questions.length} questions...`);
        try {
          await quizDbService.createQuiz(reviewerQuiz, user.id, finalReviewerId);
          console.log(`[saveReviewerToHistory] STEP 3 SUCCESS: Quiz & questions inserted.`);
        } catch (qErr) {
          console.error(`[saveReviewerToHistory] STEP 3 FAILED: Quiz insertion error:`, qErr);
          throw qErr;
        }
      } else {
        console.warn(`[saveReviewerToHistory] STEP 3 SKIPPED: No quiz found in state to save.`);
      }

      console.log(`[saveReviewerToHistory] Persistence workflow complete. Updating local store mapping...`);
      // If the database assigned a new UUID (i.e. converted from mock rev-* to uuid),
      // we must update child entities (flashcards, quizzes) to reference the new ID
      const updatedReviewers = reviewers.map((r) => r.id === originalId ? savedReviewer : r);
      const updatedFlashcards = flashcards.map((f) => f.reviewerId === originalId ? { ...f, reviewerId: finalReviewerId } : f);
      const updatedQuizzes = quizzes.map((q) => q.reviewerId === originalId ? { ...q, reviewerId: finalReviewerId } : q);

      useAppStore.setState({
        reviewers: updatedReviewers,
        flashcards: updatedFlashcards,
        quizzes: updatedQuizzes,
      });
      
      // Update SQLite with the new UUIDs and delete old mock IDs
      dbService.deleteLocalReviewer(originalId).catch(console.error);
      dbService.saveLocalReviewer(savedReviewer).catch(console.error);
      
      updatedFlashcards.filter(f => f.reviewerId === finalReviewerId).forEach(f => {
        dbService.saveLocalFlashcard(f).catch(console.error);
      });
      dbService.deleteLocalFlashcardsByReviewer(originalId).catch(console.error);

      updatedQuizzes.filter(q => q.reviewerId === finalReviewerId).forEach(q => {
        dbService.saveLocalQuiz(q).catch(console.error);
      });
      dbService.deleteLocalQuizByReviewer(originalId).catch(console.error);

      console.log(`[saveReviewerToHistory] Local SQLite mapping successfully synced.`);
    }

    // 2. Cache globally & Locally in AsyncStorage
    try {
      const currentIds = get().savedReviewerIds;
      if (currentIds.includes(finalReviewerId)) return;
      const updatedIds = [...currentIds.filter((id) => id !== reviewerId), finalReviewerId];
      
      set({ savedReviewerIds: updatedIds });
      await AsyncStorage.setItem(KEYS.SAVED_IDS, JSON.stringify(updatedIds));
    } catch (err) {
      console.error("[NoteDraftStore] Failed to cache saved reviewer locally:", err);
      // We don't throw this error to UI as it's a non-fatal cache failure if DB succeeded
    }
  },

  removeReviewerFromHistory: async (reviewerId) => {
    const user = useAppStore.getState().user;

    // 1. Primary: Delete from Supabase if logged in
    if (user) {
      try {
        // Mock IDs (rev-*) don't exist in Supabase; database rows use generated UUIDs
        if (!reviewerId.startsWith("rev-")) {
          await reviewerDbService.deleteReviewer(reviewerId);
        }
      } catch (dbErr) {
        console.error("[NoteDraftStore] Failed to delete reviewer from Supabase:", dbErr);
        // Continue to delete from local cache anyway so the UI stays in sync
      }
    }

    // 2. Cache eviction from local storage
    try {
      const updatedIds = get().savedReviewerIds.filter((id) => id !== reviewerId);
      set({ savedReviewerIds: updatedIds });
      await AsyncStorage.setItem(KEYS.SAVED_IDS, JSON.stringify(updatedIds));
      
      // We don't need to manually delete from SQLite here because app.store's 
      // deleteReviewer already handles the SQLite deletion when triggered from UI.
    } catch (err) {
      console.error("[NoteDraftStore] Failed to remove reviewer from cache:", err);
    }
  },

  generateReviewer: async () => {
    const { title, selectedTopic, content, storagePath } = get().draft;
    set({ isGenerating: true, error: null });

    try {
      // Check for duplicate jobs
      const request = { title, category: selectedTopic, content, storagePath };
      if (aiJobService.isDuplicateGeneration(request)) {
        set({ isGenerating: false, error: "A similar generation is already in progress" });
        return null;
      }

      // Create and execute the AI generation job
      const result = await aiJobService.generateReviewer(request, {
        onProgress: (progress: any) => {
          set({
            processingState: {
              status: "processing",
              progress: progress.progress,
              currentStep: progress.currentStep,
              error: undefined,
              canCancel: true,
              canRetry: false,
            },
          });
        },
        onComplete: (success: boolean, data: any, error?: string) => {
          if (success) {
            set({
              processingState: {
                status: "completed",
                progress: 100,
                currentStep: "Completed",
                error: undefined,
                canCancel: false,
                canRetry: false,
              },
            });
          } else {
            set({
              processingState: {
                status: "failed",
                progress: 0,
                currentStep: "Failed",
                error: error || "Generation failed",
                canCancel: false,
                canRetry: true,
              },
            });
          }
        },
      });

      if (!result.success || !result.data) {
        const errMsg = result.error || "Reviewer generation failed";
        set({ isGenerating: false, error: errMsg, currentJobId: null });
        return null;
      }

      const { reviewer, flashcards, quiz } = result.data;

      // Save to the main App Store
      const { addReviewer, addFlashcards, addQuiz } = useAppStore.getState();
      addReviewer(reviewer);
      addFlashcards(flashcards);
      addQuiz(quiz);

      // Reset states
      set({
        draft: { ...EMPTY_DRAFT },
        isDirty: false,
        isGenerating: false,
        error: null,
        currentJobId: null,
        processingState: null,
      });

      return reviewer.id;
    } catch (err: any) {
      const errMsg = err?.message || "Reviewer generation failed";
      set({ isGenerating: false, error: errMsg, currentJobId: null });
      return null;
    }
  },

  cancelGeneration: () => {
    const { currentJobId } = get();
    if (!currentJobId) return false;

    const cancelled = aiJobService.cancelGeneration(currentJobId);
    if (cancelled) {
      set({
        isGenerating: false,
        currentJobId: null,
        processingState: {
          status: "cancelled",
          progress: 0,
          currentStep: "Cancelled",
          error: undefined,
          canCancel: false,
          canRetry: true,
        },
      });
    }
    return cancelled;
  },

  retryGeneration: async () => {
    set({ currentJobId: null, processingState: null, error: null });
    return await get().generateReviewer();
  },

  updateProcessingState: (state: ProcessingState) => {
    set({ processingState: state });
  },
}));
