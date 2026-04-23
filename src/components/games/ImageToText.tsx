/**
 * @file Image To Text Game
 * @description ما اسم هذا؟ - Show image, type the word
 * @module ImageToText
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Question } from '../../types';

interface ImageToTextProps {
  question: Question;
  onSubmit: (answer: string, isCorrect: boolean) => void;
}

export function ImageToText({ question, onSubmit }: ImageToTextProps) {
  const [answer, setAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSubmit = () => {
    if (!answer.trim()) return;

    const correct = answer.trim().toLowerCase() === String(question.correctAnswer).toLowerCase();
    setIsCorrect(correct);
    setIsSubmitted(true);
    onSubmit(answer, correct);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSubmitted) {
      handleSubmit();
    }
  };

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="text-center">
        <h3 className="text-xl font-medium text-neutral-900 mb-4">{question.text}</h3>
      </div>

      {/* Image */}
      <div className="flex justify-center">
        <div className="relative bg-neutral-100 rounded-2xl overflow-hidden">
          {question.imageUrl ? (
            <img
              src={question.imageUrl}
              alt="ما هذا؟"
              className="max-h-64 w-auto object-contain"
            />
          ) : (
            <div className="w-64 h-64 flex items-center justify-center text-6xl">
              🖼️
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="max-w-md mx-auto space-y-4">
        <div className="relative">
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSubmitted}
            placeholder="اكتب اسم ما تراه..."
            className={cn(
              'w-full px-4 py-3 text-lg text-center border-2 rounded-xl',
              'focus:outline-none focus:ring-2 focus:ring-primary-500',
              'placeholder:text-neutral-400',
              isSubmitted && isCorrect && 'border-success-500 bg-success-50 text-success-700',
              isSubmitted && !isCorrect && 'border-danger-500 bg-danger-50 text-danger-700',
              !isSubmitted && 'border-neutral-300'
            )}
          />

          {/* Feedback Icon */}
          {isSubmitted && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">
              {isCorrect ? '✓' : '✗'}
            </span>
          )}
        </div>

        {/* Correct Answer Reveal */}
        {isSubmitted && !isCorrect && (
          <div className="text-center">
            <p className="text-neutral-600">
              الإجابة الصحيحة:{' '}
              <span className="font-bold text-success-600">{question.correctAnswer}</span>
            </p>
          </div>
        )}

        {/* Submit Button */}
        {!isSubmitted && (
          <Button variant="primary" fullWidth onClick={handleSubmit} disabled={!answer.trim()}>
            تحقق
          </Button>
        )}
      </div>
    </div>
  );
}

export default ImageToText;
