

export interface AIReviewerRequest {
  title: string;
  category: string;
  notesContent: string;
}

export interface AIReviewerResponse {
  summary: string;
  keyConcepts: string[];
  importantTerms: { term: string; definition: string }[];
}

export interface AIFlashcardsRequest {
  title: string;
  reviewerContent: string;
}

export interface AIFlashcardsResponse {
  flashcards: {
    question: string;
    answer: string;
  }[];
}

export interface AIQuizRequest {
  title: string;
  reviewerContent: string;
}

export interface AIQuizResponse {
  title: string;
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
  }[];
}
