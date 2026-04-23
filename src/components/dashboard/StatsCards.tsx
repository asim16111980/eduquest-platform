/**
 * @file Stats Cards
 * @description Quick stats cards section for dashboard
 * @module StatsCards
 */

import { useGamificationStore } from '@store/gamificationStore';
import { cn } from '@lib/utils';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  color: 'primary' | 'success' | 'warning' | 'secondary';
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  const colorClasses = {
    primary: 'bg-primary-50 border-primary-100 text-primary-600',
    success: 'bg-success-50 border-success-100 text-success-600',
    warning: 'bg-warning-50 border-warning-100 text-warning-600',
    secondary: 'bg-secondary-50 border-secondary-100 text-secondary-600',
  };

  return (
    <div
      className={cn(
        'p-4 rounded-xl border transition-all duration-200',
        'hover:shadow-md hover:-translate-y-1',
        colorClasses[color]
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="space-y-1">
        <p className="text-2xl font-bold text-neutral-900">{value}</p>
        <p className="text-sm text-neutral-600">{label}</p>
      </div>
    </div>
  );
}

export function StatsCards() {
  const stats = useGamificationStore((state) => state.stats);
  const levelInfo = useGamificationStore((state) => state.getLevelInfo());

  // Mock streak for now - would come from stats
  const streak = stats.loginStreak > 0 ? stats.loginStreak : 3;

  return (
    <section className="mb-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="💎"
          label="إجمالي النقاط"
          value={stats.totalPoints}
          color="primary"
        />
        <StatCard
          icon="🎮"
          label="الألعاب المكتملة"
          value={stats.gamesCompleted}
          color="success"
        />
        <StatCard
          icon="🔥"
          label="أعلى سلسلة انتصارات"
          value={`${streak} يوم`}
          color="warning"
        />
        <StatCard
          icon="🏆"
          label="المستوى الحالي"
          value={levelInfo.name}
          color="secondary"
        />
      </div>
    </section>
  );
}

export default StatsCards;
