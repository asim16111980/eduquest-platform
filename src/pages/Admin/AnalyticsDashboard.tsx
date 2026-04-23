/**
 * @file Analytics Dashboard
 * @description Admin analytics with metrics and insights
 * @module AnalyticsDashboard
 */

import { useState, useEffect } from 'react';
import { cn } from '@lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface GameAnalytics {
  id: string;
  title: string;
  playCount: number;
  completionRate: number;
  avgScore: number;
}

const mockGames: GameAnalytics[] = [
  { id: '1', title: 'أساسيات الرياضيات', playCount: 1250, completionRate: 85, avgScore: 78 },
  { id: '2', title: 'مستكشف العلوم', playCount: 980, completionRate: 72, avgScore: 65 },
  { id: '3', title: 'قواعد اللغة العربية', playCount: 750, completionRate: 45, avgScore: 52 },
];

const mockHeatmapData = [
  { hour: '8 صباحاً', value: 45 },
  { hour: '10 صباحاً', value: 78 },
  { hour: '12 ظهراً', value: 92 },
  { hour: '2 مساءً', value: 85 },
  { hour: '4 مساءً', value: 95 },
  { hour: '6 مساءً', value: 88 },
  { hour: '8 مساءً', value: 72 },
];

export default function AnalyticsDashboard() {
  const [games, setGames] = useState<GameAnalytics[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setGames(mockGames);
    setIsLoading(false);
  }, []);

  // Games needing improvement (low completion rate)
  const needsImprovement = games.filter((g) => g.completionRate < 60);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Most Played Games */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <h3 className="font-bold text-neutral-900 mb-4">الأكثر لعباً</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={games.slice(0, 5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="title" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="playCount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Games Needing Improvement */}
      {needsImprovement.length > 0 && (
        <div className="bg-warning-50 border border-warning-200 rounded-xl p-4">
          <h3 className="font-bold text-warning-900 mb-4">⚠️ ألعاب تحتاج تحسين</h3>
          <div className="space-y-3">
            {needsImprovement.map((game) => (
              <div key={game.id} className="bg-white rounded-lg p-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">{game.title}</p>
                  <p className="text-sm text-neutral-600">
                    معدل الإكمال: {game.completionRate}% | متوسط النتيجة: {game.avgScore}
                  </p>
                </div>
                <span className="px-3 py-1 bg-warning-100 text-warning-700 rounded-full text-sm font-medium">
                  يحتاج مراجعة
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Peak Usage Heatmap */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <h3 className="font-bold text-neutral-900 mb-4">أوقات الذروة</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockHeatmapData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Average Scores by Subject */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <h3 className="font-bold text-neutral-900 mb-4">متوسط النتائج حسب المادة</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { subject: 'الرياضيات', avg: 78 },
            { subject: 'العلوم', avg: 72 },
            { subject: 'العربية', avg: 85 },
            { subject: 'الإنجليزية', avg: 68 },
            { subject: 'التاريخ', avg: 75 },
            { subject: 'الجغرافيا', avg: 70 },
          ].map((item) => (
            <div key={item.subject} className="text-center p-3 bg-neutral-50 rounded-lg">
              <p className="text-sm text-neutral-600 mb-1">{item.subject}</p>
              <p className={cn(
                'text-2xl font-bold',
                item.avg >= 80 ? 'text-success-600' : item.avg >= 60 ? 'text-warning-600' : 'text-danger-600'
              )}>
                {item.avg}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
