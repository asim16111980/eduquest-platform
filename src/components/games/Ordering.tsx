/**
 * @file Ordering Game
 * @description رتّب بالترتيب الصحيح - Drag and drop ordering
 * @module Ordering
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Question } from '../../types';

interface OrderingProps {
  question: Question;
  onSubmit: (order: string[], isCorrect: boolean) => void;
}

interface OrderItem {
  id: string;
  text: string;
}

export function Ordering({ question, onSubmit }: OrderingProps) {
  const [items, setItems] = useState<OrderItem[]>(() => {
    // Initialize with shuffled options
    const opts = question.options?.map((opt) => ({ id: opt.id, text: opt.text })) || [];
    return [...opts].sort(() => Math.random() - 0.5);
  });
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleDragStart = (itemId: string) => {
    if (isSubmitted) return;
    setDraggedItem(itemId);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;

    const draggedIndex = items.findIndex((i) => i.id === draggedItem);
    const targetIndex = items.findIndex((i) => i.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newItems = [...items];
    const [removed] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, removed);
    setItems(newItems);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (isSubmitted) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= items.length) return;

    const newItems = [...items];
    [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];
    setItems(newItems);
  };

  const handleSubmit = () => {
    const userOrder = items.map((i) => i.id);
    const correctOrder = question.options
      ?.filter((opt) => opt.isCorrect)
      .map((opt) => opt.id) || [];

    const correct = JSON.stringify(userOrder) === JSON.stringify(correctOrder);
    setIsCorrect(correct);
    setIsSubmitted(true);
    onSubmit(userOrder, correct);
  };

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="text-center">
        <h3 className="text-xl font-medium text-neutral-900">{question.text}</h3>
        <p className="text-neutral-600 mt-2">اسحب العناصر أو استخدم الأسهم لترتيبها</p>
      </div>

      {/* Orderable List */}
      <div className="max-w-md mx-auto space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            draggable={!isSubmitted}
            onDragStart={() => handleDragStart(item.id)}
            onDragOver={(e) => handleDragOver(e, item.id)}
            onDragEnd={handleDragEnd}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border-2',
              'transition-all cursor-grab active:cursor-grabbing',
              draggedItem === item.id && 'opacity-50',
              !isSubmitted && 'bg-white border-neutral-200 hover:border-primary-300',
              isSubmitted && isCorrect && 'bg-success-50 border-success-300',
              isSubmitted && !isCorrect && 'bg-danger-50 border-danger-300'
            )}
          >
            {/* Number */}
            <span className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
              {index + 1}
            </span>

            {/* Text */}
            <span className="flex-1 text-right font-medium">{item.text}</span>

            {/* Arrow Controls */}
            {!isSubmitted && (
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="w-6 h-6 flex items-center justify-center rounded bg-neutral-100 hover:bg-neutral-200 disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === items.length - 1}
                  className="w-6 h-6 flex items-center justify-center rounded bg-neutral-100 hover:bg-neutral-200 disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Submit Button */}
      {!isSubmitted && (
        <div className="text-center">
          <Button variant="primary" onClick={handleSubmit}>
            تحقق من الترتيب
          </Button>
        </div>
      )}

      {/* Feedback */}
      {isSubmitted && (
        <div className={cn(
          'text-center p-4 rounded-xl',
          isCorrect ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-700'
        )}>
          {isCorrect ? (
            <p className="font-medium">✓ رائع! الترتيب صحيح</p>
          ) : (
            <div>
              <p className="font-medium mb-2">✗ الترتيب غير صحيح</p>
              <p className="text-sm">حاول مرة أخرى أو انتقل للسؤال التالي</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Ordering;
