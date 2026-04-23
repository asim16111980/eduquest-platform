/**
 * @file Card Match Game
 * @description بطاقات المطابقة - Memory matching game
 * @module CardMatch
 */

import { useState, useEffect, useCallback } from 'react';
import { cn } from '@lib/utils';
import type { Question } from '../../types';

interface CardMatchProps {
  question: Question;
  onComplete: (attempts: number, timeTaken: number) => void;
}

interface Card {
  id: string;
  content: string;
  pairId: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export function CardMatch({ question, onComplete }: CardMatchProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<Card[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [startTime] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  // Initialize cards from question pairs
  useEffect(() => {
    if (!question.options) return;

    // Create pairs from options
    const pairs: Card[] = [];
    question.options.forEach((option, index) => {
      const pairId = `pair_${index}`;
      pairs.push(
        { id: `card_${index}_a`, content: option.text, pairId, isFlipped: false, isMatched: false },
        { id: `card_${index}_b`, content: String(option.isCorrect ? option.text : ''), pairId, isFlipped: false, isMatched: false }
      );
    });

    // Shuffle cards
    const shuffled = [...pairs].sort(() => Math.random() - 0.5);
    setCards(shuffled);
  }, [question]);

  // Handle card flip
  const handleCardClick = useCallback((card: Card) => {
    if (isLocked || card.isFlipped || card.isMatched) return;

    const newFlippedCards = [...flippedCards, card];
    setFlippedCards(newFlippedCards);

    setCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, isFlipped: true } : c))
    );

    if (newFlippedCards.length === 2) {
      setIsLocked(true);
      setAttempts((prev) => prev + 1);

      const [first, second] = newFlippedCards;

      if (first.pairId === second.pairId) {
        // Match found
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pairId === first.pairId ? { ...c, isMatched: true } : c
            )
          );
          setFlippedCards([]);
          setIsLocked(false);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCards([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  }, [flippedCards, isLocked]);

  // Check for completion
  useEffect(() => {
    const allMatched = cards.length > 0 && cards.every((c) => c.isMatched);
    if (allMatched && !isComplete) {
      setIsComplete(true);
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      onComplete(attempts, timeTaken);
    }
  }, [cards, attempts, startTime, onComplete, isComplete]);

  const matchedCount = cards.filter((c) => c.isMatched).length / 2;
  const totalPairs = cards.length / 2;

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="text-center">
        <h3 className="text-xl font-medium text-neutral-900 mb-2">{question.text}</h3>
        <p className="text-neutral-600">
          اضغط على البطاقات للكشف عنها وابحث عن الأزواج المتطابقة
        </p>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-center gap-6 text-sm">
        <div className="bg-neutral-100 px-4 py-2 rounded-lg">
          <span className="text-neutral-600">المحاولات: </span>
          <span className="font-medium">{attempts}</span>
        </div>
        <div className="bg-neutral-100 px-4 py-2 rounded-lg">
          <span className="text-neutral-600">الأزواج: </span>
          <span className="font-medium">{matchedCount} / {totalPairs}</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card)}
            disabled={card.isMatched || isLocked}
            className={cn(
              'aspect-square rounded-xl transition-all duration-300',
              'flex items-center justify-center text-center p-2',
              'border-2 font-medium',
              card.isMatched && 'bg-success-100 border-success-300 opacity-50',
              card.isFlipped && !card.isMatched && 'bg-primary-50 border-primary-300',
              !card.isFlipped && !card.isMatched && 'bg-neutral-100 border-neutral-200 hover:border-primary-300',
              isLocked && !card.isFlipped && 'cursor-not-allowed'
            )}
          >
            {card.isFlipped || card.isMatched ? (
              <span className="text-sm">{card.content}</span>
            ) : (
              <span className="text-2xl">❓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CardMatch;
