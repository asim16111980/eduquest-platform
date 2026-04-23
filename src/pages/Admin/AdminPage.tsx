/**
 * @file Admin Dashboard Page
 * @description Main admin dashboard with role-based access
 * @module AdminPage
 */

import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';
import { ROUTES } from '@lib/constants';
import { cn } from '@lib/utils';

// Admin sub-pages
import AdminOverview from './AdminOverview';
import UserManagement from './UserManagement';
import GamesManagement from './GamesManagement';
import ContentManagement from './ContentManagement';
import AnalyticsDashboard from './AnalyticsDashboard';

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'لوحة التحكم', icon: '📊' },
  { id: 'users', label: 'المستخدمون', icon: '👥' },
  { id: 'games', label: 'الألعاب', icon: '🎮' },
  { id: 'content', label: 'المحتوى', icon: '📝' },
  { id: 'analytics', label: 'الإحصائيات', icon: '📈' },
];

export function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const { error: toastError } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check admin role
  if (!isAuthenticated || user?.role !== 'admin') {
    toastError('غير مصرح', 'ليس لديك صلاحية الوصول للوحة الإدارة');
    return <Navigate to={ROUTES.dashboard} replace />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview />;
      case 'users':
        return <UserManagement />;
      case 'games':
        return <GamesManagement />;
      case 'content':
        return <ContentManagement />;
      case 'analytics':
        return <AnalyticsDashboard />;
      default:
        return <AdminOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed right-0 top-0 h-full bg-white border-l border-neutral-200 z-40',
          'transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Header */}
        <div className={cn('p-4 border-b border-neutral-200', sidebarCollapsed && 'flex justify-center')}>
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚙️</span>
            {!sidebarCollapsed && (
              <span className="font-bold text-neutral-900">لوحة الإدارة</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                activeTab === item.id
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-neutral-600 hover:bg-neutral-50',
                sidebarCollapsed && 'justify-center px-2'
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <span className="text-xl">{item.icon}</span>
              {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Back to Dashboard */}
        <div className={cn('absolute bottom-4 left-4 right-4', sidebarCollapsed && 'flex justify-center')}>
          <Link
            to={ROUTES.dashboard}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-neutral-600 hover:bg-neutral-50',
              sidebarCollapsed && 'justify-center'
            )}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {!sidebarCollapsed && <span>العودة للرئيسية</span>}
          </Link>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'absolute -left-4 top-1/2 w-8 h-8 bg-white border border-neutral-200',
            'rounded-full shadow-md flex items-center justify-center',
            'hover:bg-neutral-50 transition-colors'
          )}
        >
          <svg
            className={cn(
              'w-4 h-4 text-neutral-600 transition-transform',
              sidebarCollapsed && 'rotate-180'
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          'transition-all duration-300 min-h-screen',
          sidebarCollapsed ? 'mr-16' : 'mr-64'
        )}>
        {/* Top Bar */}
        <header className="bg-white border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-neutral-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-neutral-600">
                مرحباً، {user?.arabicName}
              </span>
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
                {user?.arabicName?.charAt(0) || '👤'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default AdminPage;
