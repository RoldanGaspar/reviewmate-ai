import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppUser, Reviewer, Flashcard, Quiz, Note } from '../types';
import {
  MOCK_REVIEWERS,
  MOCK_FLASHCARDS,
  MOCK_QUIZZES,
} from '../lib/mockData';
import * as dbService from '../services/db.service';

interface StudyStats {
  totalCardsStudied: number;
  quizSessionsCount: number;
  averageQuizAccuracy: number;
  studyStreak: number;
}

interface AppState {
  user: AppUser | null;
  isLoading: boolean;
  notes: Note[];
  reviewers: Reviewer[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  stats: StudyStats;
  themePreference: 'system' | 'light' | 'dark';
  
  // Actions
  setUser: (user: AppUser | null) => void;
  setLoading: (loading: boolean) => void;
  setThemePreference: (theme: 'system' | 'light' | 'dark') => void;
  
  // Notes actions
  setNotes: (notes: Note[]) => void;
  addNote: (note: Note) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  // Reviewer actions
  addReviewer: (reviewer: Reviewer) => void;
  deleteReviewer: (id: string) => void;
  updateReviewer: (id: string, updates: Partial<Reviewer>) => void;
  
  // Flashcard actions
  addFlashcards: (cards: Flashcard[]) => void;
  deleteFlashcardsForReviewer: (reviewerId: string) => void;
  
  // Quiz actions
  addQuiz: (quiz: Quiz) => void;
  deleteQuizForReviewer: (reviewerId: string) => void;
  
  // Stat actions
  incrementCardsStudied: (count: number) => void;
  recordQuizResult: (score: number, totalQuestions: number) => void;
  
  // Database & Seed
  loadLocalDatabase: () => Promise<void>;
  reset: () => void;
  seedMockData: () => void;
}

const ZERO_STATS: StudyStats = {
  totalCardsStudied: 0,
  quizSessionsCount: 0,
  averageQuizAccuracy: 0,
  studyStreak: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
  user: null,
  isLoading: false,
  notes: [],
  reviewers: [],
  flashcards: [],
  quizzes: [],
  stats: ZERO_STATS,
  themePreference: 'system',

  setUser: (user: AppUser | null) => set({ user }),
  setLoading: (loading: boolean) => set({ isLoading: loading }),
  setThemePreference: (theme: 'system' | 'light' | 'dark') => set({ themePreference: theme }),

  loadLocalDatabase: async () => {
    try {
      const reviewers = await dbService.getLocalReviewers();
      const flashcards = await dbService.getLocalFlashcards();
      const quizzes = await dbService.getLocalQuizzes();
      set({ reviewers, flashcards, quizzes });
    } catch (e) {
      console.error("[AppStore] Failed to load local DB:", e);
    }
  },

  setNotes: (notes: Note[]) => set({ notes }),
  addNote: (note: Note) => set((state) => ({ notes: [note, ...state.notes] })),
  updateNote: (id: string, updates: Partial<Note>) =>
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n
      ),
    })),
  deleteNote: (id: string) =>
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    })),

  addReviewer: (reviewer: Reviewer) => {
    dbService.saveLocalReviewer(reviewer).catch(console.error);
    set((state) => ({ reviewers: [reviewer, ...state.reviewers] }));
  },

  deleteReviewer: (id: string) => {
    dbService.deleteLocalReviewer(id).catch(console.error);
    set((state) => ({
      reviewers: state.reviewers.filter((r) => r.id !== id),
      flashcards: state.flashcards.filter((f) => f.reviewerId !== id),
      quizzes: state.quizzes.filter((q) => q.reviewerId !== id),
    }));
  },

  updateReviewer: (id: string, updates: Partial<Reviewer>) => {
    set((state) => {
      const updatedReviewers = state.reviewers.map((r) =>
        r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r
      );
      const updatedReviewer = updatedReviewers.find(r => r.id === id);
      if (updatedReviewer) {
        dbService.saveLocalReviewer(updatedReviewer).catch(console.error);
      }
      return { reviewers: updatedReviewers };
    });
  },

  addFlashcards: (cards: Flashcard[]) => {
    cards.forEach(c => dbService.saveLocalFlashcard(c).catch(console.error));
    set((state) => ({ flashcards: [...cards, ...state.flashcards] }));
  },

  deleteFlashcardsForReviewer: (reviewerId: string) => {
    dbService.deleteLocalFlashcardsByReviewer(reviewerId).catch(console.error);
    set((state) => ({
      flashcards: state.flashcards.filter((f) => f.reviewerId !== reviewerId),
    }));
  },

  addQuiz: (quiz: Quiz) => {
    dbService.saveLocalQuiz(quiz).catch(console.error);
    set((state) => ({ quizzes: [quiz, ...state.quizzes] }));
  },

  deleteQuizForReviewer: (reviewerId: string) => {
    dbService.deleteLocalQuizByReviewer(reviewerId).catch(console.error);
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q.reviewerId !== reviewerId),
    }));
  },

  incrementCardsStudied: (count: number) =>
    set((state) => ({
      stats: {
        ...state.stats,
        totalCardsStudied: state.stats.totalCardsStudied + count,
      },
    })),

  recordQuizResult: (score: number, totalQuestions: number) =>
    set((state) => {
      const accuracy = Math.round((score / totalQuestions) * 100);
      const newCount = state.stats.quizSessionsCount + 1;
      const newAccuracy = Math.round(
        (state.stats.averageQuizAccuracy * state.stats.quizSessionsCount + accuracy) / newCount
      );
      return {
        stats: {
          ...state.stats,
          quizSessionsCount: newCount,
          averageQuizAccuracy: newAccuracy,
        },
      };
    }),

  reset: () =>
    set({
      user: null,
      isLoading: false,
      notes: [],
      reviewers: [],
      flashcards: [],
      quizzes: [],
      stats: ZERO_STATS,
    }),

  seedMockData: () =>
    set((state) => {
      // Don't re-seed if already populated
      if (state.reviewers.length > 0) return {};
      
      // Persist to SQLite
      MOCK_REVIEWERS.forEach(r => dbService.saveLocalReviewer(r).catch(console.error));
      MOCK_FLASHCARDS.forEach(f => dbService.saveLocalFlashcard(f).catch(console.error));
      MOCK_QUIZZES.forEach(q => dbService.saveLocalQuiz(q).catch(console.error));
      
      return {
        reviewers: MOCK_REVIEWERS,
        flashcards: MOCK_FLASHCARDS,
        quizzes: MOCK_QUIZZES,
      };
    }),
  }),
  {
    name: 'reviewmate-app-storage',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({
      user: state.user,
      notes: state.notes,
      stats: state.stats,
      themePreference: state.themePreference,
    }),
  }
));