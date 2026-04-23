/**
 * @file Fill Grid Game
 * @description أكمل الشبكة - Crossword style grid
 * @module FillGrid
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Question } from '../../types';

interface FillGridProps {
  question: Question;
  onSubmit: (answers: string[], isCorrect: boolean) => void;
}

interface GridCell {
  id: string;
  letter: string;
  userLetter: string;
  isRevealed: boolean;
  isCorrect: boolean | null;
}

export function FillGrid({ question, onSubmit }: FillGridProps) {
  const [cells, setCells] = useState<GridCell[]>(() => {
    const correctAnswer = String(question.correctAnswer);
    return correctAnswer.split('').map((letter, index) => ({
      id: `cell_${index}`,
      letter,
      userLetter: '',
      isRevealed: false,
      isCorrect: null,
    }));
  });
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleLetterChange = (cellId: string, value: string) => {
    if (isSubmitted) return;

    const letter = value.slice(-1); // Get last character
    setCells((prev) =>
      prev.map((cell) =>
        cell.id === cellId ? { ...cell, userLetter: letter } : cell
      )
    );

    // Auto-focus next cell
    const currentIndex = cells.findIndex((c) => c.id === cellId);
    if (currentIndex < cells.length - 1 && letter) {
      const nextInput = document.getElementById(`cell_${currentIndex + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, cellId: string) => {
    const currentIndex = cells.findIndex((c) => c.id === cellId);

    if (e.key === 'Backspace' && !cells[currentIndex].userLetter) {
      e.preventDefault();
      const prevInput = document.getElementById(`cell_${currentIndex - 1}`);
      prevInput?.focus();
    }
  };

  const useHint = () => {
    if (isSubmitted) return;

    // Find first unrevealed incorrect cell
    const hintIndex = cells.findIndex(
      (cell) => !cell.isRevealed && cell.userLetter !== cell.letter
    );

    if (hintIndex !== -1) {
      setCells((prev) =>
        prev.map((cell, index) =>
          index === hintIndex ? { ...cell, isRevealed: true, userLetter: cell.letter } : cell
        )
      );
      setHintsUsed((prev) => prev + 1);
    }
  };

  const handleSubmit = () => {
    const userAnswer = cells.map((c) => c.userLetter).join('');
    const correctAnswer = cells.map((c) => c.letter).join('');
    const isCorrect = userAnswer === correctAnswer;

    setCells((prev) =>
      prev.map((cell) => ({
        ...cell,
        isCorrect: cell.userLetter === cell.letter,
      }))
    );
    setIsSubmitted(true);
    onSubmit(cells.map((c) => c.userLetter), isCorrect);
  };

  const allFilled = cells.every((c) => c.userLetter || c.isRevealed);

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="text-center">
        {question.imageUrl && (
          <img
            src={question.imageUrl}
            alt="صورة السؤال"
            className="max-h-48 mx-auto rounded-xl mb-4"
          />
        )}
        <h3 className="text-xl font-medium text-neutral-900">{question.text}</h3>
      </div>

      {/* Grid */}
      <div className="flex justify-center">
        <div className="flex flex-wrap gap-1 justify-center" dir="rtl">
          {cells.map((cell) => (
            <input
              key={cell.id}
              id={cell.id}
              type="text"
              maxLength={1}
              value={cell.userLetter}
              disabled={cell.isRevealed || isSubmitted}
              onChange={(e) => handleLetterChange(cell.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, cell.id)}
              className={cn(
                'w-12 h-12 text-center text-xl font-bold border-2 rounded-lg',
                'focus:outline-none focus:ring-2 focus:ring-primary-500',
                cell.isRevealed && 'bg-warning-100 border-warning-300 text-warning-700',
                isSubmitted && cell.isCorrect && 'bg-success-100 border-success-300 text-success-700',
                isSubmitted && !cell.isCorrect && 'bg-danger-100 border-danger-300 text-danger-700',
                !isSubmitted && !cell.isRevealed && 'bg-white border-neutral-300'
              )}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-4">
        {!isSubmitted && (
          <>
            <Button
              variant="outline"
              onClick={useHint}
              disabled={hintsUsed >= 2}
            >
              تلميح ({2 - hintsUsed} متبقي)
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={!allFilled}
            >
              تحقق
            </Button>
          </>
        )}
      </div>

      {/* Hint Cost */}
      {!isSubmitted && hintsUsed > 0 && (
        <p className="text-center text-sm text-warning-600">
          -{hintsUsed * 5} نقاط لاستخدام التلميحات
        </p>
      )}
    </div>
  );
}

export default FillGrid;
