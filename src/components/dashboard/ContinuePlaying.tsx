/**
 * @file Continue Playing
 * @description "Continue where you left off" section
 * @module ContinuePlaying
 */

import { Link } from 'react-router-dom';
import { SUBJECTS } from '@lib/constants';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Subject } from '../../types';

interface ContinueGameCardProps {
  gameId: string;
  title: string;
  subject: Subject;
  difficulty: 'easy' | 'medium' | 'hard';
  progress: number;
}

function ContinueGameCard({ gameId, title, subject, difficulty, progress }: ContinueGameCardProps) {
  const subjectInfo = SUBJECTS[subject];

  const difficultyLabels = {
    easy: { text: 'سهل', color: 'bg-success-100 text-success-700' },
    medium: { text: 'متوسط', color: 'bg-warning-100 text-warning-700' },
    hard: { text: 'صعب', color: 'bg-danger-100 text-danger-700' },
  };

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-2xl">
          {subjectInfo?.icon || '📚'}
        </div>
        <div className="flex-1">
          <h3 className="font-medium text-neutral-900 mb-1">{title}</h3>
          <div className="flex items-center gap-2">
            <span className={cn('px-2 py-0.5 text-xs rounded-full', difficultyLabels[difficulty].color)}>
              {difficultyLabels[difficulty].text}
            </span>
            <span className="text-xs text-neutral-500">{subjectInfo?.label}</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-neutral-600">التقدم</span>
          <span className="font-medium text-primary-600">{progress}%</span>
        </div>
        <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Link to={`/play/${gameId}`}>
        <Button variant="primary" size="sm" fullWidth>
          متابعة اللعب
        </Button>
      </Link>
    </div>
  );
}

export function ContinuePlaying() {
  // Mock data - would come from actual game progress
  const mockGames = [
    {
      gameId: '1',
      title: 'ملك الرياضيات',
      subject: 'math' as Subject,
      difficulty: 'medium' as const,
      progress: 65,
    },
    {
      gameId: '2',
      title: 'مغامرة العلوم',
      subject: 'science' as Subject,
      difficulty: 'easy' as const,
      progress: 40,
    },
    {
      gameId: '3',
      title: 'تحدي اللغة العربية',
      subject: 'arabic' as Subject,
      difficulty: 'hard' as const,
      progress: 80,
    },
  ];

  if (mockGames.length === 0) {
    return (
      <section className="mb-8">
        <div className="bg-neutral-50 rounded-xl p-8 text-center">
          <span className="text-4xl mb-3 block">🎮</span>
          <h3 className="font-medium text-neutral-900 mb-2">ابدأ مغامرتك التعليمية!</h3>
          <p className="text-neutral-600 mb-4">اختار لعبة من المواد وابدأ رحلة التعلم الممتعة</p>
          <Link to="/games">
            <Button variant="primary">استكشف الألعاب</Button>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-neutral-900 mb-4">واصل من حيث توقفت</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockGames.map((game) => (
          <ContinueGameCard key={game.gameId} {...game} />
        ))}
      </div>
    </section>
  );
}

export default ContinuePlaying;
