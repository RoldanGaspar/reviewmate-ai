import { useState, useCallback } from "react";
import { useAppStore } from "../../../store/app.store";

export interface FlashcardSessionCard {
  id: string;
  question: string;
  answer: string;
  reviewerId: string;
}

type CardStatus = "unseen" | "mastered" | "review";

export function useFlashcardSession(cards: FlashcardSessionCard[]) {
  const { incrementCardsStudied } = useAppStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [statuses, setStatuses] = useState<Record<string, CardStatus>>({});

  const currentCard = cards[currentIndex] ?? null;
  const totalCards = cards.length;
  const progress = totalCards > 0 ? (currentIndex + 1) / totalCards : 0;

  const flip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const advance = useCallback(
    (mastered: boolean) => {
      if (!currentCard) return;

      // Track card status
      setStatuses((prev) => ({
        ...prev,
        [currentCard.id]: mastered ? "mastered" : "review",
      }));

      if (mastered) {
        setMasteredCount((c) => c + 1);
      } else {
        setReviewCount((c) => c + 1);
      }

      // Always count as studied
      incrementCardsStudied(1);

      if (currentIndex < totalCards - 1) {
        setIsFlipped(false);
        setTimeout(() => setCurrentIndex((i) => i + 1), 120);
      } else {
        setIsComplete(true);
      }
    },
    [currentCard, currentIndex, totalCards, incrementCardsStudied]
  );

  const previous = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((i) => i - 1), 120);
    }
  }, [currentIndex]);

  const reset = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
    setMasteredCount(0);
    setReviewCount(0);
    setStatuses({});
  }, []);

  const cardStatus = currentCard ? (statuses[currentCard.id] ?? "unseen") : "unseen";
  const accuracy =
    masteredCount + reviewCount > 0
      ? Math.round((masteredCount / (masteredCount + reviewCount)) * 100)
      : 0;

  return {
    currentCard,
    currentIndex,
    totalCards,
    progress,
    isFlipped,
    isComplete,
    masteredCount,
    reviewCount,
    accuracy,
    cardStatus,
    flip,
    advance,
    previous,
    reset,
  };
}
