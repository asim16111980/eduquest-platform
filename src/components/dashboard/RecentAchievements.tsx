/**
 * @file Recent Achievements
 * @description Recent badges earned section
 * @module RecentAchievements
 */

import { Link } from 'react-router-dom';
import { BADGES } from '@store/gamificationStore';
import { cn } from '@lib/utils';

interface BadgeCardProps {
  badgeId: string;
  earnedAt: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'اليوم';
  if (diffDays === 1) return 'أمس';
  if (diffDays < 7) return `منذ ${diffDays} أيام`;
  if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسابيع`;
  return date.toLocaleDateString('ar-EG');
}

function BadgeCard({ badgeId, earnedAt }: BadgeCardProps) {
  const badge = BADGES.find((b) => b.id === badgeId);
  if (!badge) return null;

  const colorClasses: Record<string, string> = {
    primary: 'bg-primary-50 border-primary-200',
    secondary: 'bg-secondary-50 border-secondary-200',
    success: 'bg-success-50 border-success-200',
    warning: 'bg-warning-50 border-warning-200',
    danger: 'bg-danger-50 border-danger-200',
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    teal: 'bg-teal-50 border-teal-200',
    purple: 'bg-purple-50 border-purple-200',
    orange: 'bg-orange-50 border-orange-200',
    amber: 'bg-amber-50 border-amber-200',
  };

  return (
    <div
      className={cn(
        'flex items-center gap-4 p-4 rounded-xl border',
        'hover:shadow-md transition-shadow',
        colorClasses[badge.color] || 'bg-neutral-50 border-neutral-200'
      )}
    >
      <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center text-3xl shadow-sm">
        {badge.icon}
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-neutral-900 mb-1">{badge.name}</h3>
        <p className="text-sm text-neutral-600 mb-1">{badge.description}</p>
        <p className="text-xs text-neutral-500">{formatDate(earnedAt)}</p>
      </div>
    </div>
  );
}

export function RecentAchievements() {

  // Mock earned badges with dates - would come from actual data
  const recentBadges = [
    { badgeId: 'first-game', earnedAt: new Date(Date.now() - 86400000).toISOString() },
    { badgeId: 'point-collector', earnedAt: new Date(Date.now() - 172800000).toISOString() },
    { badgeId: 'persistent', earnedAt: new Date(Date.now() - 259200000).toISOString() },
  ].slice(0, 3);

  if (recentBadges.length === 0) {
    return (
      <section className="mb-8">
        <div className="bg-neutral-50 rounded-xl p-6 text-center">
          <span className="text-3xl mb-2 block">🏆</span>
          <h3 className="font-medium text-neutral-900 mb-1">ابدأ في جمع الإنجازات!</h3>
          <p className="text-sm text-neutral-600">أكمل الألعاب وحقق النقاط لتحصل على شارات مميزة</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-neutral-900">إنجازاتي الأخيرة</h2>
        <Link
          to="/achievements"
          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          عرض كل الإنجازات →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {recentBadges.map((badge) => (
          <BadgeCard key={badge.badgeId} {...badge} />
        ))}
      </div>
    </section>
  );
}

export default RecentAchievements;
