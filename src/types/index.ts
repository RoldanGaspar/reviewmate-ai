export type AppUser = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

export type Reviewer = {
  id: string;
  title: string;
  summary: string | null;
  keyConcepts: Record<string, any> | any[] | null;
  importantTerms: Record<string, any> | any[] | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Flashcard = {
  id: string;
  question: string;
  answer: string;
  reviewerId: string;
};

export type Quiz = {
  id: string;
  title: string;
  reviewerId: string;
  questions: QuizQuestion[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

// src/types/index.ts
export interface Note {
    id: string | number;
    title: string;
    content: string;
    createdAt: string | Date;
    updatedAt?: string | Date;
}

// Add this:
export interface Summary {
    id: string;
    noteId: string;
    content: string;           // The summarized text
    createdAt: string;
    model?: string;            // e.g., "gpt-4o", "claude", etc.
  }