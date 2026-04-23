/**
 * @file Games Management
 * @description Admin games CRUD with question editor
 * @module GamesManagement
 */

import { useState, useEffect, useRef } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { GameType, Difficulty, Subject } from '../../types';

interface Game {
  id: string;
  title: string;
  arabicTitle: string;
  subject: Subject;
  grade: number;
  gameType: GameType;
  difficulty: Difficulty;
  pointsReward: number;
  isActive: boolean;
  playCount: number;
}

const mockGames: Game[] = [
  { id: '1', title: 'Math Basics', arabicTitle: 'أساسيات الرياضيات', subject: 'math', grade: 5, gameType: 'MultipleChoice', difficulty: 'easy', pointsReward: 10, isActive: true, playCount: 234 },
  { id: '2', title: 'Science Explorer', arabicTitle: 'مستكشف العلوم', subject: 'science', grade: 7, gameType: 'CardMatch', difficulty: 'medium', pointsReward: 20, isActive: true, playCount: 189 },
  { id: '3', title: 'Arabic Grammar', arabicTitle: 'قواعد اللغة العربية', subject: 'arabic', grade: 9, gameType: 'FillGrid', difficulty: 'hard', pointsReward: 35, isActive: false, playCount: 56 },
];

export default function GamesManagement() {
  const [games] = useState<Game[]>(mockGames);
  const [showEditor, setShowEditor] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management for modal
  useEffect(() => {
    if (showEditor) {
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showEditor]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showEditor) {
        setShowEditor(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showEditor]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-neutral-900">إدارة الألعاب</h2>
        <Button variant="primary" onClick={() => { setEditingGame(null); setShowEditor(true); }}>
          + لعبة جديدة
        </Button>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {games.map((game) => (
          <div key={game.id} className="bg-white rounded-xl border border-neutral-200 p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-neutral-900">{game.arabicTitle}</h3>
                <p className="text-sm text-neutral-500">{game.title}</p>
              </div>
              <span
                className={cn(
                  'px-2 py-1 rounded-full text-xs font-medium',
                  game.isActive ? 'bg-success-100 text-success-700' : 'bg-neutral-100 text-neutral-600'
                )}
              >
                {game.isActive ? 'نشط' : 'غير نشط'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm mb-4">
              <div>
                <span className="text-neutral-500">المادة: </span>
                <span className="font-medium">{game.subject}</span>
              </div>
              <div>
                <span className="text-neutral-500">الصف: </span>
                <span className="font-medium">{game.grade}</span>
              </div>
              <div>
                <span className="text-neutral-500">النوع: </span>
                <span className="font-medium">{game.gameType}</span>
              </div>
              <div>
                <span className="text-neutral-500">المستوى: </span>
                <span className="font-medium">{game.difficulty}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
              <span className="text-sm text-neutral-600">
                🎮 {game.playCount} مرة لعب
              </span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => { setEditingGame(game); setShowEditor(true); }}>
                  تعديل
                </Button>
                <Button variant="outline" size="sm">
                  معاينة
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-modal-title"
          onClick={() => setShowEditor(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 id="editor-modal-title" className="text-xl font-bold">
                {editingGame ? 'تعديل اللعبة' : 'لعبة جديدة'}
              </h2>
              <button
                ref={closeButtonRef}
                onClick={() => setShowEditor(false)}
                className="text-neutral-400 hover:text-neutral-600"
                aria-label="إغلاق"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Game Form would go here */}
            <div className="text-center py-12 text-neutral-500">
              نموذج تحرير اللعبة (قيد التطوير)
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-neutral-200">
              <Button variant="outline" onClick={() => setShowEditor(false)}>إلغاء</Button>
              <Button variant="primary">حفظ</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
