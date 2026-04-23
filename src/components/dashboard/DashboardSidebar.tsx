/**
 * @file Dashboard Sidebar
 * @description Collapsible sidebar with navigation and user info
 * @module DashboardSidebar
 */

import { Link, useLocation } from 'react-router-dom';
import { cn } from '@lib/utils';
import { ROUTES } from '@lib/constants';
import { useAuth } from '@hooks/useAuth';
import { useGamificationStore } from '@store/gamificationStore';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { path: ROUTES.dashboard, label: 'الرئيسية', icon: '🏠' },
  { path: ROUTES.games, label: 'موادي', icon: '📚' },
  { path: '/achievements', label: 'إنجازاتي', icon: '🏆' },
  { path: ROUTES.leaderboard, label: 'المتصدرون', icon: '📊' },
  { path: ROUTES.profile, label: 'الإعدادات', icon: '⚙️' },
];

interface DashboardSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

/**
 * Dashboard Sidebar Component
 *
 * Collapsible sidebar with user info, navigation, and points display.
 * Shows as a drawer on mobile and persistent sidebar on desktop.
 */
export function DashboardSidebar({ isCollapsed, onToggle }: DashboardSidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const progress = useGamificationStore((state) => state.getProgressToNextLevel());
  const levelInfo = useGamificationStore((state) => state.getLevelInfo());

  if (!user) return null;

  return (
    <aside
      className={cn(
        'fixed right-0 top-0 h-full bg-white border-l border-neutral-200 z-40',
        'transition-all duration-300 ease-in-out',
        'lg:translate-x-0',
        isCollapsed ? 'w-16' : 'w-64',
        'max-lg:hidden'
      )}
    >
      {/* Collapse Toggle */}
      <button
        onClick={onToggle}
        className={cn(
          'absolute -left-4 top-6 w-8 h-8 bg-white border border-neutral-200',
          'rounded-full shadow-md flex items-center justify-center',
          'hover:bg-neutral-50 transition-colors z-50'
        )}
        aria-label={isCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
      >
        <svg
          className={cn(
            'w-4 h-4 text-neutral-600 transition-transform',
            isCollapsed && 'rotate-180'
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <div className="flex flex-col h-full p-4">
        {/* Logo */}
        <div className={cn('mb-6', isCollapsed && 'flex justify-center')}>
          <Link to={ROUTES.home} className="flex items-center gap-2">
            <span className="text-2xl">🎮</span>
            {!isCollapsed && (
              <span className="font-display font-bold text-lg text-neutral-900">EduQuest</span>
            )}
          </Link>
        </div>

        {/* User Profile */}
        <div
          className={cn(
            'mb-6 p-3 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl',
            isCollapsed && 'p-2'
          )}
        >
          <div className={cn('flex items-center gap-3', isCollapsed && 'flex-col')}>
            <div
              className={cn(
                'bg-primary-500 text-white rounded-full flex items-center justify-center font-bold',
                isCollapsed ? 'w-10 h-10 text-lg' : 'w-12 h-12 text-xl'
              )}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.arabicName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                user.arabicName?.charAt(0) || '👤'
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-medium text-neutral-900 truncate">
                  {user.arabicName}
                </p>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-neutral-600">الصف {user.grade}</span>
                  <span
                    className={cn(
                      'px-1.5 py-0.5 text-xs font-medium rounded-full',
                      levelInfo.color === 'neutral' && 'bg-neutral-100 text-neutral-700',
                      levelInfo.color === 'primary' && 'bg-primary-100 text-primary-700',
                      levelInfo.color === 'success' && 'bg-success-100 text-success-700',
                      levelInfo.color === 'warning' && 'bg-warning-100 text-warning-700',
                      levelInfo.color === 'secondary' && 'bg-secondary-100 text-secondary-700',
                      levelInfo.color === 'danger' && 'bg-danger-100 text-danger-700'
                    )}
                  >
                    {levelInfo.name}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Points Progress */}
          {!isCollapsed && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-neutral-600">النقاط</span>
                <span className="font-medium text-primary-600">
                  {progress.current} / {progress.next}
                </span>
              </div>
              <div className="h-2 bg-white rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
              {progress.pointsNeeded > 0 && (
                <p className="text-xs text-neutral-500 mt-1">
                  {progress.pointsNeeded} نقطة للمستوى التالي
                </p>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
                  isCollapsed && 'justify-center px-2'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <span className="text-xl">{item.icon}</span>
                {!isCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className={cn('mt-auto pt-4 border-t border-neutral-200', isCollapsed && 'text-center')}>
          <button
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 w-full rounded-lg',
              'text-neutral-600 hover:bg-danger-50 hover:text-danger-600 transition-colors',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <span className="text-xl">🚪</span>
            {!isCollapsed && <span>تسجيل الخروج</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}

export default DashboardSidebar;
