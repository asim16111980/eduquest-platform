/**
 * @file Admin Overview
 * @description Dashboard overview with stats and charts
 * @module AdminOverview
 */

import { useEffect, useState } from 'react';
import { cn } from '@lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface AdminStats {
  totalUsers: number;
  activeToday: number;
  gamesPlayedToday: number;
  newRegistrationsWeek: number;
}

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userGrowthData, setUserGrowthData] = useState<Array<{ name: string; users: number }>>([]);
  const [subjectData, setSubjectData] = useState<Array<{ name: string; value: number }>>([]);
  const [stageData, setStageData] = useState<Array<{ name: string; value: number }>>([]);

  useEffect(() => {
    // Mock data - replace with actual Supabase queries
    setStats({
      totalUsers: 1250,
      activeToday: 89,
      gamesPlayedToday: 342,
      newRegistrationsWeek: 47,
    });

    setUserGrowthData([
      { name: 'السبت', users: 1200 },
      { name: 'الأحد', users: 1215 },
      { name: 'الاثنين', users: 1225 },
      { name: 'الثلاثاء', users: 1235 },
      { name: 'الأربعاء', users: 1242 },
      { name: 'الخميس', users: 1248 },
      { name: 'الجمعة', users: 1250 },
    ]);

    setSubjectData([
      { name: 'الرياضيات', value: 450 },
      { name: 'العلوم', value: 380 },
      { name: 'العربية', value: 320 },
      { name: 'الإنجليزية', value: 280 },
      { name: 'التاريخ', value: 180 },
      { name: 'الجغرافيا', value: 150 },
    ]);

    setStageData([
      { name: 'الابتدائية', value: 520 },
      { name: 'الإعدادية', value: 430 },
      { name: 'الثانوية', value: 300 },
    ]);

    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="👥"
          label="إجمالي المستخدمين"
          value={stats?.totalUsers || 0}
          color="primary"
        />
        <StatCard
          icon="✅"
          label="نشطون اليوم"
          value={stats?.activeToday || 0}
          color="success"
        />
        <StatCard
          icon="🎮"
          label="ألعاب اليوم"
          value={stats?.gamesPlayedToday || 0}
          color="secondary"
        />
        <StatCard
          icon="📈"
          label="تسجيلات الأسبوع"
          value={stats?.newRegistrationsWeek || 0}
          color="warning"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <h3 className="font-medium text-neutral-900 mb-4">نمو المستخدمين</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Games by Subject */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <h3 className="font-medium text-neutral-900 mb-4">الألعاب حسب المادة</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Stage Distribution */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4">
        <h3 className="font-medium text-neutral-900 mb-4">توزيع المراحل الدراسية</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stageData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stageData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: 'primary' | 'success' | 'secondary' | 'warning';
}) {
  const colorClasses = {
    primary: 'bg-primary-50 border-primary-100',
    success: 'bg-success-50 border-success-100',
    secondary: 'bg-secondary-50 border-secondary-100',
    warning: 'bg-warning-50 border-warning-100',
  };

  return (
    <div className={cn('p-4 rounded-xl border text-center', colorClasses[color])}>
      <span className="text-3xl mb-2 block">{icon}</span>
      <p className="text-2xl font-bold text-neutral-900">{value.toLocaleString('ar-EG')}</p>
      <p className="text-sm text-neutral-600 mt-1">{label}</p>
    </div>
  );
}
