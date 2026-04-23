/**
 * @file Multiple Choice Game
 * @description اختر الإجابة الصحيحة - Multiple choice question with 4 options
 * @module MultipleChoice
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import type { Question } from '../../types';

interface MultipleChoiceProps {
  question: Question;
  onAnswer: (isCorrect: boolean) => void;
  showResult?: boolean;
}

export function MultipleChoice({ question, onAnswer, showResult = false }: MultipleChoiceProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const hasAnswered = selectedOption !== null;
  const shouldReveal = showResult || isRevealed;

  const handleSelect = (optionId: string, isCorrect: boolean) => {
    if (hasAnswered) return;

    setSelectedOption(optionId);
    setIsRevealed(true);
    onAnswer(isCorrect);
  };

  return (
    <div className="space-y-6">
      {/* Question Text */}
      <div className="text-center">
        {question.imageUrl && (
          <div className="mb-4 flex justify-center">
            <img
              src={question.imageUrl}
              alt="صورة السؤال"
              className="max-h-48 rounded-xl object-contain"
            />
          </div>
        )}
        <h3 className="text-xl font-medium text-neutral-900 leading-relaxed">
          {question.text}
        </h3>
      </div>

      {/* Answer Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {question.options?.map((option, index) => {
          const isSelected = selectedOption === option.id;
          const isCorrect = option.isCorrect;
          const showCorrect = shouldReveal && isCorrect;
          const showWrong = shouldReveal && isSelected && !isCorrect;

          return (
            <button
              key={option.id}
              onClick={() => handleSelect(option.id, option.isCorrect)}
              disabled={hasAnswered}
              className={cn(
                'relative p-6 rounded-xl border-2 text-right transition-all duration-300',
                'hover:shadow-md active:scale-98',
                showCorrect && 'bg-success-50 border-success-500 shadow-success',
                showWrong && 'bg-danger-50 border-danger-500',
                !shouldReveal && isSelected && 'border-primary-500 bg-primary-50',
                !shouldReveal && !isSelected && 'border-neutral-200 hover:border-primary-300',
                hasAnswered && !isSelected && 'opacity-60'
              )}
            >
              {/* Option Letter */}
              <span
                className={cn(
                  'absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                  showCorrect && 'bg-success-500 text-white',
                  showWrong && 'bg-danger-500 text-white',
                  !shouldReveal && isSelected && 'bg-primary-500 text-white',
                  !shouldReveal && !isSelected && 'bg-neutral-100 text-neutral-600'
                )}
              >
                {String.fromCharCode(65 + index)}
              </span>

              {/* Option Text */}
              <span className="text-lg">{option.text}</span>

              {/* Feedback Icons */}
              {showCorrect && (
                <span className="absolute top-3 right-3 text-success-500 text-xl">✓</span>
              )}
              {showWrong && (
                <span className="absolute top-3 right-3 text-danger-500 text-xl">✗</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default MultipleChoice;
