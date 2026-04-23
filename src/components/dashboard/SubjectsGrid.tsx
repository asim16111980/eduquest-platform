/**
 * @file Subjects Grid
 * @description Subject cards grid for dashboard
 * @module SubjectsGrid
 */

import { Link } from 'react-router-dom';
import { SUBJECTS } from '@lib/constants';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { Subject } from '../../types';

interface SubjectCardProps {
  subject: Subject;
  gamesAvailable: number;
  completedGames: number;
  bestScore: number;
}

function SubjectCard({ subject, gamesAvailable, completedGames, bestScore }: SubjectCardProps) {
  const subjectInfo = SUBJECTS[subject];

  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 hover:border-blue-300 text-blue-600',
    green: 'bg-green-50 border-green-200 hover:border-green-300 text-green-600',
    teal: 'bg-teal-50 border-teal-200 hover:border-teal-300 text-teal-600',
    purple: 'bg-purple-50 border-purple-200 hover:border-purple-300 text-purple-600',
    orange: 'bg-orange-50 border-orange-200 hover:border-orange-300 text-orange-600',
    amber: 'bg-amber-50 border-amber-200 hover:border-amber-300 text-amber-600',
  };

  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-all duration-200',
        'hover:shadow-md hover:-translate-y-1',
        colorClasses[subjectInfo?.color as keyof typeof colorClasses] || colorClasses.blue
      )}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl bg-white/80 flex items-center justify-center text-3xl shadow-sm">
          {subjectInfo?.icon}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-neutral-900 text-lg mb-1">{subjectInfo?.label}</h3>
          <p className="text-sm text-neutral-600">{gamesAvailable} لعبة متاحة</p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-600">الألعاب المكتملة</span>
          <span className="font-medium">
            {completedGames} / {gamesAvailable}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-600">أفضل نتيجة</span>
          <span className="font-medium text-success-600">{bestScore}%</span>
        </div>
      </div>

      <Link to={`/games?subject=${subject}`}>
        <Button variant="outline" size="sm" fullWidth>
          استكشف الألعاب
        </Button>
      </Link>
    </div>
  );
}

export function SubjectsGrid() {
  // Mock data - would come from actual stats
  const subjectsData: SubjectCardProps[] = [
    { subject: 'math', gamesAvailable: 12, completedGames: 5, bestScore: 95 },
    { subject: 'arabic', gamesAvailable: 8, completedGames: 3, bestScore: 88 },
    { subject: 'science', gamesAvailable: 10, completedGames: 4, bestScore: 92 },
    { subject: 'english', gamesAvailable: 6, completedGames: 2, bestScore: 85 },
    { subject: 'history', gamesAvailable: 5, completedGames: 1, bestScore: 78 },
    { subject: 'geography', gamesAvailable: 7, completedGames: 2, bestScore: 82 },
  ];

  return (
    <section className="mb-8">
      <h2 className="text-xl font-bold text-neutral-900 mb-4">المواد الدراسية</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjectsData.map((data) => (
          <SubjectCard key={data.subject} {...data} />
        ))}
      </div>
    </section>
  );
}

export default SubjectsGrid;
