/**
 * @file Text To Image Game
 * @description اختر الصورة المناسبة - Show text, select matching image
 * @module TextToImage
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import type { Question } from '../../types';

interface TextToImageProps {
  question: Question;
  onSubmit: (answer: string, isCorrect: boolean) => void;
}

export function TextToImage({ question, onSubmit }: TextToImageProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSelect = (optionId: string, isCorrect: boolean) => {
    if (isSubmitted) return;

    setSelectedOption(optionId);
    setIsSubmitted(true);
    onSubmit(optionId, isCorrect);
  };

  return (
    <div className="space-y-6">
      {/* Question Text */}
      <div className="text-center">
        <h3 className="text-xl font-medium text-neutral-900 mb-2">{question.text}</h3>
        <p className="text-neutral-600">اختر الصورة الصحيحة</p>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
        {question.options?.map((option) => {
          const isSelected = selectedOption === option.id;
          const showCorrect = isSubmitted && option.isCorrect;
          const showWrong = isSubmitted && isSelected && !option.isCorrect;

          return (
            <button
              key={option.id}
              onClick={() => handleSelect(option.id, option.isCorrect)}
              disabled={isSubmitted}
              className={cn(
                'relative aspect-square rounded-xl overflow-hidden transition-all',
                'border-2 hover:shadow-lg',
                showCorrect && 'border-success-500 ring-2 ring-success-500',
                showWrong && 'border-danger-500',
                isSelected && !isSubmitted && 'border-primary-500 ring-2 ring-primary-500',
                !isSubmitted && !isSelected && 'border-neutral-200 hover:border-primary-300'
              )}
            >
              {option.imageUrl ? (
                <img
                  src={option.imageUrl}
                  alt={option.text}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-neutral-100">
                  <span className="text-4xl">{option.text}</span>
                </div>
              )}

              {/* Feedback Overlay */}
              {showCorrect && (
                <div className="absolute inset-0 bg-success-500/20 flex items-center justify-center">
                  <span className="text-4xl bg-success-500 text-white w-12 h-12 rounded-full flex items-center justify-center">
                    ✓
                  </span>
                </div>
              )}
              {showWrong && (
                <div className="absolute inset-0 bg-danger-500/20 flex items-center justify-center">
                  <span className="text-4xl bg-danger-500 text-white w-12 h-12 rounded-full flex items-center justify-center">
                    ✗
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TextToImage;
