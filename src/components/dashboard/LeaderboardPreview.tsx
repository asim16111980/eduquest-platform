/**
 * @file Leaderboard Preview
 * @description Top students leaderboard preview
 * @module LeaderboardPreview
 */

import { Link } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { useGamificationStore } from '@store/gamificationStore';
import { cn } from '@lib/utils';

interface LeaderboardRowProps {
  rank: number;
  name: string;
  points: number;
  avatar?: string;
  isCurrentUser?: boolean;
}

function LeaderboardRow({ rank, name, points, avatar, isCurrentUser }: LeaderboardRowProps) {
  const rankStyles = {
    1: 'bg-yellow-100 text-yellow-700',
    2: 'bg-gray-100 text-gray-700',
    3: 'bg-amber-100 text-amber-700',
  };

  return (
    <div
      className={cn(
        'flex items-center gap-4 p-3 rounded-lg',
        isCurrentUser && 'bg-primary-50 border border-primary-200',
        !isCurrentUser && 'hover:bg-neutral-50'
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
          rankStyles[rank as keyof typeof rankStyles] || 'bg-neutral-100 text-neutral-600'
        )}
      >
        {rank}
      </div>

      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-lg">
        {avatar || '👤'}
      </div>

      <div className="flex-1">
        <p className={cn('font-medium', isCurrentUser && 'text-primary-900')}>{name}</p>
      </div>

      <div className="text-left">
        <p className="font-bold text-primary-600">{points.toLocaleString('ar-EG')}</p>
        <p className="text-xs text-neutral-500">نقطة</p>
      </div>
    </div>
  );
}

export function LeaderboardPreview() {
  const { user } = useAuth();
  const leaderboard = useGamificationStore((state) => state.getLeaderboard(5, 5));

  // Add current user to leaderboard
  const userEntry = user
    ? { name: user.arabicName, points: user.points || 0, avatar: user.avatarUrl, isCurrentUser: true }
    : null;

  const displayLeaderboard = [
    ...leaderboard,
    ...(userEntry ? [{ ...userEntry, rank: 6 }] : []),
  ].slice(0, 6);

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-neutral-900">المتصدرون</h2>
        <Link
          to="/leaderboard"
          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          عرض القائمة الكاملة →
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <div className="space-y-1">
          {displayLeaderboard.map((entry, index) => (
            <LeaderboardRow
              key={entry.name}
              rank={(entry as { rank?: number }).rank || index + 1}
              name={entry.name}
              points={entry.points}
              avatar={entry.avatar}
              isCurrentUser={(entry as { isCurrentUser?: boolean }).isCurrentUser}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default LeaderboardPreview;
