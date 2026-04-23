/**
 * @file Dashboard Page
 * @description Main dashboard with sidebar and all sections
 * @module DashboardPage
 */

import { useState } from 'react';
import {
  DashboardSidebar,
  WelcomeHeader,
  StatsCards,
  ContinuePlaying,
  SubjectsGrid,
  RecentAchievements,
  LeaderboardPreview,
} from '@components/dashboard';
import { useAuth } from '@hooks/useAuth';
import { cn } from '@lib/utils';

/**
 * Dashboard Page Component
 *
 * Main dashboard with collapsible sidebar and all content sections:
 * - Welcome header with daily quote
 * - Stats cards
 * - Continue playing section
 * - Subjects grid
 * - Recent achievements
 * - Leaderboard preview
 */
export function DashboardPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Desktop Sidebar */}
      <DashboardSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <div
        className={cn(
          'fixed inset-y-0 right-0 w-64 bg-white shadow-xl z-50 transform transition-transform lg:hidden',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="p-4">
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="absolute top-4 left-4 w-8 h-8 flex items-center justify-center"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          {/* Mobile sidebar content */}
          <div className="mt-12">
            <DashboardSidebar isCollapsed={false} onToggle={() => {}} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main
        className={cn(
          'transition-all duration-300 min-h-screen',
          'lg:mr-64',
          sidebarCollapsed && 'lg:mr-16'
        )}
      >
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-neutral-200 p-4 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-neutral-100"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-display font-bold text-lg">EduQuest</span>
          <div className="w-10" />
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <WelcomeHeader />
          <StatsCards />
          <ContinuePlaying />
          <SubjectsGrid />
          <RecentAchievements />
          <LeaderboardPreview />
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
