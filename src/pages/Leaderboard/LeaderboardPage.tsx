/**
 * @file Leaderboard Page
 * @description Students leaderboard with filters
 * @module LeaderboardPage
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { fetchLeaderboard } from '@lib/gameService';
import { ROUTES, SUBJECTS } from '@lib/constants';
import { cn } from '@lib/utils';
import type { Subject } from '../../types';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  grade: number;
  avatar?: string;
  totalPoints: number;
  gamesPlayed: number;
  change?: number;
}

type LeaderboardScope = 'grade' | 'stage' | 'all';
type TimePeriod = 'week' | 'month' | 'all';

export function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scope, setScope] = useState<LeaderboardScope>('grade');
  const [subject, setSubject] = useState<Subject | null>(null);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('week');

  useEffect(() => {
    const loadLeaderboard = async () => {
      setIsLoading(true);
      const { leaderboard } = await fetchLeaderboard({
        scope,
        grade: user?.grade,
        stage: user?.stage,
        subject: subject || undefined,
        timePeriod,
        limit: 50,
      });
      setEntries(leaderboard);
      setIsLoading(false);
    };

    loadLeaderboard();
  }, [scope, subject, timePeriod, user]);

  // Find user's position
  const userEntry = entries.find((e) => e.userId === user?.id);

  // Top 3 podium
  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3);

  const podiumConfig = [
    { rank: 2, height: 'h-24', color: 'bg-gray-200', medal: '🥈' },
    { rank: 1, height: 'h-32', color: 'bg-yellow-200', medal: '🥇' },
    { rank: 3, height: 'h-20', color: 'bg-amber-200', medal: '🥉' },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.dashboard}
              className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span>العودة</span>
            </Link>
            <h1 className="text-xl font-bold text-neutral-900">المتصدرون</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {[
            { value: 'grade' as const, label: 'نفس الصف' },
            { value: 'stage' as const, label: 'نفس المرحلة' },
            { value: 'all' as const, label: 'جميع الطلاب' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setScope(tab.value)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap',
                scope === tab.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-neutral-600 hover:bg-neutral-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <select
            value={subject || ''}
            onChange={(e) => setSubject((e.target.value as Subject) || null)}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          >
            <option value="">جميع المواد</option>
            {Object.entries(SUBJECTS).map(([key, subj]) => (
              <option key={key} value={key}>
                {subj.label}
              </option>
            ))}
          </select>

          <select
            value={timePeriod}
            onChange={(e) => setTimePeriod(e.target.value as TimePeriod)}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          >
            <option value="week">هذا الأسبوع</option>
            <option value="month">هذا الشهر</option>
            <option value="all">كل الأوقات</option>
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-neutral-200 rounded-full" />
                  <div className="w-10 h-10 bg-neutral-200 rounded-full" />
                  <div className="flex-1 h-4 bg-neutral-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl mb-4 block">🏆</span>
            <h3 className="text-lg font-medium text-neutral-900 mb-2">لا توجد بيانات</h3>
            <p className="text-neutral-600">كن أول المتصدرين بإكمال المزيد من الألعاب!</p>
          </div>
        ) : (
          <>
            {/* Podium */}
            {topThree.length > 0 && (
              <div className="flex justify-center items-end gap-4 mb-8">
                {podiumConfig
                  .filter((p) => topThree[p.rank - 1])
                  .map((podium) => {
                    const entry = topThree[podium.rank - 1];
                    return (
                      <div key={podium.rank} className="flex flex-col items-center">
                        <div className="mb-2 text-center">
                          <div className="text-3xl mb-1">{entry.avatar || '👤'}</div>
                          <p className="font-medium text-sm truncate max-w-20">
                            {entry.name}
                          </p>
                          <p className="text-xs text-neutral-500">{entry.totalPoints.toLocaleString('ar-EG')}</p>
                        </div>
                        <div
                          className={cn(
                            'w-20 rounded-t-lg flex items-center justify-center',
                            podium.height,
                            podium.color
                          )}
                        >
                          <span className="text-3xl">{podium.medal}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* List */}
            <div className="space-y-2">
              {rest.map((entry) => (
                <div
                  key={entry.userId}
                  className={cn(
                    'bg-white rounded-xl p-4 flex items-center gap-4',
                    entry.userId === user?.id && 'ring-2 ring-primary-500 bg-primary-50'
                  )}
                >
                  {/* Rank */}
                  <div className="w-8 text-center font-bold text-neutral-500">
                    {entry.rank}
                  </div>

                  {/* Avatar */}
                  <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center text-xl">
                    {entry.avatar || '👤'}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <p className="font-medium">{entry.name}</p>
                    <p className="text-xs text-neutral-500">الصف {entry.grade}</p>
                  </div>

                  {/* Stats */}
                  <div className="text-left">
                    <p className="font-bold text-primary-600">
                      {entry.totalPoints.toLocaleString('ar-EG')}
                    </p>
                    <div className="flex items-center gap-1 text-xs">
                      {entry.change && entry.change > 0 && (
                        <span className="text-success-600">↑{entry.change}</span>
                      )}
                      {entry.change && entry.change < 0 && (
                        <span className="text-danger-600">↓{Math.abs(entry.change)}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* User Position (if not in visible list) */}
        {user && userEntry && userEntry.rank > 3 && (
          <div className="sticky bottom-4 mt-4">
            <div className="bg-primary-600 text-white rounded-xl p-4 flex items-center gap-4 shadow-lg">
              <div className="w-8 text-center font-bold">{userEntry.rank}</div>
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                {userEntry.avatar || user.avatarUrl || '👤'}
              </div>
              <div className="flex-1">
                <p className="font-medium">أنت</p>
                <p className="text-xs text-primary-200">الصف {user.grade}</p>
              </div>
              <div className="text-left">
                <p className="font-bold">{userEntry.totalPoints.toLocaleString('ar-EG')}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default LeaderboardPage;
