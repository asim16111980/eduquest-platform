/**
 * @file Statistics Panel
 * @description Statistics with charts for profile page
 * @module StatisticsPanel
 */

import { useGamificationStore, BADGES } from '@store/gamificationStore';
import { SUBJECTS } from '@lib/constants';
import { cn } from '@lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

export function StatisticsPanel() {
  const stats = useGamificationStore((state) => state.stats);
  const earnedBadges = useGamificationStore((state) => state.earnedBadges);
  const subjectStats = useGamificationStore((state) => state.getSubjectStats());
  const recentSessions = useGamificationStore((state) => state.getRecentSessions(10));

  // Prepare subject chart data
  const subjectChartData = subjectStats.map((s) => ({
    name: SUBJECTS[s.subject]?.label.slice(0, 4) || s.subject,
    games: s.gamesCount,
    score: s.avgScore,
  }));

  // Prepare progress over time data (mock for now)
  const progressData = recentSessions.map((session, index) => ({
    day: `يوم ${index + 1}`,
    points: session.score,
  }));

  const completionRate = stats.gamesPlayed > 0
    ? Math.round((stats.gamesCompleted / stats.gamesPlayed) * 100)
    : 0;

  return (
    <section className="bg-white rounded-xl border border-neutral-200 p-6 mb-6">
      <h2 className="text-lg font-bold text-neutral-900 mb-4">الإحصائيات</h2>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatBox label="إجمالي النقاط" value={stats.totalPoints} color="primary" />
        <StatBox label="المستوى" value={stats.level} color="secondary" />
        <StatBox label="الألعاب المكتملة" value={stats.gamesCompleted} color="success" />
        <StatBox label="نسبة الإكمال" value={`${completionRate}%`} color="warning" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Activity by Subject */}
        <div className="border border-neutral-100 rounded-lg p-4">
          <h3 className="font-medium text-neutral-900 mb-4">النشاط حسب المادة</h3>
          <div className="h-48">
            {subjectChartData.some((d) => d.games > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ direction: 'rtl', textAlign: 'right' }}
                    formatter={(value) => [value, 'عدد الألعاب']}
                  />
                  <Bar dataKey="games" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="لا توجد بيانات كافية. ابدأ اللعب لرؤية إحصائياتك!" />
            )}
          </div>
        </div>

        {/* Progress Over Time */}
        <div className="border border-neutral-100 rounded-lg p-4">
          <h3 className="font-medium text-neutral-900 mb-4">التقدم عبر الزمن</h3>
          <div className="h-48">
            {progressData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} hide />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ direction: 'rtl', textAlign: 'right' }}
                    formatter={(value) => [value, 'النقاط']}
                  />
                  <Line
                    type="monotone"
                    dataKey="points"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: '#22c55e', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="لا توجد بيانات كافية. ابدأ اللعب لرؤية تقدمك!" />
            )}
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div>
        <h3 className="font-medium text-neutral-900 mb-4">الإنجازات والشارات</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {BADGES.map((badge) => {
            const isEarned = earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={cn(
                  'p-3 rounded-lg border text-center transition-all',
                  isEarned
                    ? 'bg-white border-neutral-200'
                    : 'bg-neutral-50 border-neutral-100 opacity-50 grayscale'
                )}
              >
                <div className="text-3xl mb-2">{badge.icon}</div>
                <p className="font-medium text-sm text-neutral-900">{badge.name}</p>
                <p className="text-xs text-neutral-500 mt-1">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StatBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: 'primary' | 'secondary' | 'success' | 'warning';
}) {
  const colorClasses = {
    primary: 'bg-primary-50 border-primary-100',
    secondary: 'bg-secondary-50 border-secondary-100',
    success: 'bg-success-50 border-success-100',
    warning: 'bg-warning-50 border-warning-100',
  };

  return (
    <div className={cn('p-3 rounded-lg border text-center', colorClasses[color])}>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-600 mt-1">{label}</p>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-4">
      <span className="text-3xl mb-2">📊</span>
      <p className="text-sm text-neutral-500">{message}</p>
    </div>
  );
}

export default StatisticsPanel;
