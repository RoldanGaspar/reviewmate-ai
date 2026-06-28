import { useState, useCallback } from "react";
import { useAppStore } from "../../../store/app.store";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface ActiveQuiz {
  id: string;
  title: string;
  reviewerId: string;
  questions: QuizQuestion[];
}

type AnswerState = "unanswered" | "correct" | "incorrect";

export function useQuizSession(quiz: ActiveQuiz | null) {
  const { recordQuizResult } = useAppStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const questions = quiz?.questions ?? [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex] ?? null;
  const progress = totalQuestions > 0 ? (currentIndex + 1) / totalQuestions : 0;
  const accuracy =
    currentIndex > 0
      ? Math.round((score / (isComplete ? totalQuestions : currentIndex)) * 100)
      : 0;

  const answerState: AnswerState = !isSubmitted
    ? "unanswered"
    : selectedOption === currentQuestion?.correctAnswer
    ? "correct"
    : "incorrect";

  const selectOption = useCallback(
    (idx: number) => {
      if (isSubmitted) return;
      setSelectedOption(idx);
    },
    [isSubmitted]
  );

  const submitAnswer = useCallback(() => {
    if (selectedOption === null || isSubmitted || !currentQuestion) return;
    setIsSubmitted(true);
    if (selectedOption === currentQuestion.correctAnswer) {
      setScore((s) => s + 1);
    }
  }, [selectedOption, isSubmitted, currentQuestion]);

  const nextQuestion = useCallback(() => {
    if (!quiz) return;
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      // +1 because score state hasn't updated yet for last question when correct
      const finalScore =
        selectedOption === currentQuestion?.correctAnswer ? score + 1 : score;
      recordQuizResult(finalScore, totalQuestions);
      setIsComplete(true);
    }
  }, [quiz, currentIndex, totalQuestions, score, selectedOption, currentQuestion, recordQuizResult]);

  const reset = useCallback(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setIsComplete(false);
  }, []);

  return {
    currentQuestion,
    currentIndex,
    totalQuestions,
    progress,
    selectedOption,
    isSubmitted,
    isComplete,
    score,
    accuracy,
    answerState,
    selectOption,
    submitAnswer,
    nextQuestion,
    reset,
  };
}
