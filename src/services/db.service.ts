import * as SQLite from 'expo-sqlite';
import { Reviewer, Flashcard, Quiz } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export const initDB = async () => {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('reviewmate.db');
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS reviewers (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT,
      keyConcepts TEXT,
      importantTerms TEXT,
      rawText TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id TEXT PRIMARY KEY,
      reviewerId TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      nextReviewDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (reviewerId) REFERENCES reviewers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      reviewerId TEXT NOT NULL,
      title TEXT NOT NULL,
      questions TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (reviewerId) REFERENCES reviewers(id) ON DELETE CASCADE
    );
  `);
  
  return db;
};

// --- Reviewers DAO ---

export const getLocalReviewers = async (): Promise<Reviewer[]> => {
  if (!db) await initDB();
  const rows = await db!.getAllAsync<any>('SELECT * FROM reviewers ORDER BY createdAt DESC');
  return rows.map(row => ({
    id: row.id,
    title: row.title,
    summary: row.summary,
    keyConcepts: row.keyConcepts ? JSON.parse(row.keyConcepts) : null,
    importantTerms: row.importantTerms ? JSON.parse(row.importantTerms) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }));
};

export const saveLocalReviewer = async (reviewer: Reviewer): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync(
    `INSERT OR REPLACE INTO reviewers (id, title, summary, keyConcepts, importantTerms, createdAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      reviewer.id,
      reviewer.title,
      reviewer.summary || null,
      reviewer.keyConcepts ? JSON.stringify(reviewer.keyConcepts) : null,
      reviewer.importantTerms ? JSON.stringify(reviewer.importantTerms) : null,
      reviewer.createdAt.toISOString(),
      reviewer.updatedAt.toISOString(),
    ]
  );
};

export const deleteLocalReviewer = async (id: string): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM reviewers WHERE id = ?', [id]);
};

// --- Flashcards DAO ---

export const getLocalFlashcards = async (): Promise<Flashcard[]> => {
  if (!db) await initDB();
  const rows = await db!.getAllAsync<any>('SELECT * FROM flashcards ORDER BY createdAt DESC');
  return rows.map(row => ({
    id: row.id,
    reviewerId: row.reviewerId,
    question: row.question,
    answer: row.answer,
  }));
};

export const saveLocalFlashcard = async (flashcard: Flashcard): Promise<void> => {
  if (!db) await initDB();
  const now = new Date().toISOString();
  await db!.runAsync(
    `INSERT OR REPLACE INTO flashcards (id, reviewerId, question, answer, createdAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      flashcard.id,
      flashcard.reviewerId,
      flashcard.question,
      flashcard.answer,
      now,
      now,
    ]
  );
};

export const deleteLocalFlashcardsByReviewer = async (reviewerId: string): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM flashcards WHERE reviewerId = ?', [reviewerId]);
};

// --- Quizzes DAO ---

export const getLocalQuizzes = async (): Promise<Quiz[]> => {
  if (!db) await initDB();
  const rows = await db!.getAllAsync<any>('SELECT * FROM quizzes ORDER BY createdAt DESC');
  return rows.map(row => ({
    id: row.id,
    reviewerId: row.reviewerId,
    title: row.title,
    questions: row.questions ? JSON.parse(row.questions) : [],
  }));
};

export const saveLocalQuiz = async (quiz: Quiz): Promise<void> => {
  if (!db) await initDB();
  const now = new Date().toISOString();
  await db!.runAsync(
    `INSERT OR REPLACE INTO quizzes (id, reviewerId, title, questions, createdAt, updatedAt) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      quiz.id,
      quiz.reviewerId,
      quiz.title,
      JSON.stringify(quiz.questions),
      now,
      now,
    ]
  );
};

export const deleteLocalQuizByReviewer = async (reviewerId: string): Promise<void> => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM quizzes WHERE reviewerId = ?', [reviewerId]);
};
