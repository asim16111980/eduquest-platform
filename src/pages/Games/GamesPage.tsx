/**
 * @file Games List Page
 * @description Subject games list with filters
 * @module GamesPage
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGamesListStore } from '@store/gamesListStore';
import { useAuth } from '@hooks/useAuth';
import { fetchGames } from '@lib/gameService';
import { SUBJECTS, DIFFICULTIES, ROUTES } from '@lib/constants';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Subject, GameType } from '../../types';

const GAME_TYPES: { value: GameType; label: string; icon: string }[] = [
  { value: 'MultipleChoice', label: 'اختيار من متعدد', icon: '🔘' },
  { value: 'CardMatch', label: 'بطاقات المطابقة', icon: '🎴' },
  { value: 'FillGrid', label: 'أكمل الشبكة', icon: '🔲' },
  { value: 'ImageToText', label: 'ما اسم هذا', icon: '🖼️' },
  { value: 'TextToImage', label: 'اختر الصورة', icon: '🎯' },
  { value: 'Ordering', label: 'رتّب', icon: '📋' },
];

export function GamesPage() {
  const { subject } = useParams<{ subject: string }>();
  const { user } = useAuth();
  const { filteredGames, filters, isLoading, setGames, setFilters, setLoading, setError } =
    useGamesListStore();

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Fetch games on mount
  useEffect(() => {
    if (!subject) return;

    const loadGames = async () => {
      setLoading(true);
      const { games, error } = await fetchGames({
        subject: subject as Subject,
        grade: filters.grade || user?.grade,
        stage: user?.stage,
      });

      if (error) {
        setError(error);
      } else {
        setGames(games);
      }
      setLoading(false);
    };

    loadGames();
  }, [subject, user, setGames, setLoading, setError, filters.grade]);

  // Auto-set grade filter from user
  useEffect(() => {
    if (user?.grade && !filters.grade) {
      setFilters({ grade: user.grade });
    }
  }, [user, filters.grade, setFilters]);

  const subjectData = subject ? SUBJECTS[subject as Subject] : null;

  // Game Card Component
  const GameCard = ({ game }: { game: (typeof filteredGames)[0] }) => {
    const difficultyData = DIFFICULTIES[game.difficulty];

    return (
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-md transition-shadow">
        {/* Thumbnail */}
        <div className="aspect-video bg-neutral-100 relative">
          {game.thumbnailUrl ? (
            <img
              src={game.thumbnailUrl}
              alt={game.arabicTitle}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">
              {subjectData?.icon}
            </div>
          )}
          <div
            className={cn(
              'absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium',
              difficultyData.color === 'success' && 'bg-success-100 text-success-700',
              difficultyData.color === 'warning' && 'bg-warning-100 text-warning-700',
              difficultyData.color === 'danger' && 'bg-danger-100 text-danger-700'
            )}
          >
            {difficultyData.label}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-neutral-900 mb-1">{game.arabicTitle}</h3>
          <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
            {game.arabicDescription}
          </p>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-neutral-500 mb-4">
            <span className="flex items-center gap-1">
              🎮 {GAME_TYPES.find((t) => t.value === game.gameType)?.label}
            </span>
            <span className="flex items-center gap-1">
              💎 {game.pointsReward} نقطة
            </span>
            {game.timeLimit > 0 && (
              <span className="flex items-center gap-1">
                ⏱️ {Math.floor(game.timeLimit / 60)} دقيقة
              </span>
            )}
          </div>

          {/* Progress */}
          {game.userCompleted && game.userBestScore !== undefined && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-success-600">✓ مكتمل</span>
                <span className="text-neutral-600">أفضل نتيجة: {game.userBestScore}%</span>
              </div>
            </div>
          )}

          {/* CTA */}
          <Link to={`/play/${game.id}`}>
            <Button variant="primary" fullWidth size="sm">
              {game.userCompleted ? 'العب مجدداً' : 'ابدأ اللعب'}
            </Button>
          </Link>
        </div>
      </div>
    );
  };

  if (!subjectData) {
    return <div>الموضوع غير موجود</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.dashboard}
              className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span>العودة للرئيسية</span>
            </Link>

            <div className="flex items-center gap-3">
              <span className="text-3xl">{subjectData.icon}</span>
              <div>
                <h1 className="text-xl font-bold text-neutral-900">{subjectData.label}</h1>
                <p className="text-sm text-neutral-600">{filteredGames.length} لعبة متاحة</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
          className="lg:hidden w-full mb-4 px-4 py-2 bg-white border border-neutral-200 rounded-lg flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          الفلاتر
        </button>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <aside
            className={cn(
              'lg:w-64 flex-shrink-0',
              isMobileFiltersOpen ? 'block' : 'hidden lg:block'
            )}
          >
            <div className="bg-white rounded-xl border border-neutral-200 p-4 space-y-6">
              {/* Grade Filter */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">الصف</label>
                <select
                  value={filters.grade || ''}
                  onChange={(e) => setFilters({ grade: Number(e.target.value) || null })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>الصف {g}</option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">المستوى</label>
                <div className="space-y-1">
                  {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setFilters({ difficulty: d === 'all' ? null : d })}
                      className={cn(
                        'w-full text-right px-3 py-2 rounded-lg text-sm transition-colors',
                        (d === 'all' && !filters.difficulty) || filters.difficulty === d
                          ? 'bg-primary-50 text-primary-700'
                          : 'hover:bg-neutral-50'
                      )}
                    >
                      {d === 'all' ? 'الكل' : DIFFICULTIES[d].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Game Type Filter */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">نوع اللعبة</label>
                <div className="space-y-1">
                  {GAME_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() =>
                        setFilters({
                          gameType: filters.gameType === type.value ? null : type.value,
                        })
                      }
                      className={cn(
                        'w-full text-right px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2',
                        filters.gameType === type.value
                          ? 'bg-primary-50 text-primary-700'
                          : 'hover:bg-neutral-50'
                      )}
                    >
                      <span>{type.icon}</span>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">الحالة</label>
                <div className="flex gap-2">
                  {(['all', 'completed', 'new'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilters({ status: s })}
                      className={cn(
                        'flex-1 px-3 py-2 rounded-lg text-sm transition-colors',
                        filters.status === s
                          ? 'bg-primary-50 text-primary-700'
                          : 'hover:bg-neutral-50'
                      )}
                    >
                      {s === 'all' ? 'الكل' : s === 'completed' ? 'مكتمل' : 'جديد'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset Button */}
              <button
                onClick={() => setFilters({ difficulty: null, gameType: null, status: 'all' })}
                className="w-full py-2 text-sm text-neutral-600 hover:text-neutral-900"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          </aside>

          {/* Games Grid */}
          <main className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-xl border border-neutral-200 p-4 animate-pulse">
                    <div className="aspect-video bg-neutral-200 rounded-lg mb-4"></div>
                    <div className="h-5 bg-neutral-200 rounded mb-2"></div>
                    <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : filteredGames.length === 0 ? (
              /* Empty State */
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🎮</span>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">لا توجد ألعاب متطابقة</h3>
                <p className="text-neutral-600 mb-4">جرّب تغيير الفلاتر أو اختر صفاً آخر</p>
                <button
                  onClick={() =>
                    setFilters({ difficulty: null, gameType: null, status: 'all' })
                  }
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  إعادة ضبط الفلاتر
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredGames.map((game) => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default GamesPage;
