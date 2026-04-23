/**
 * @file Profile Page
 * @description User profile page with all sections
 * @module ProfilePage
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ProfileHeader,
  PersonalInfoForm,
  StatisticsPanel,
  SecuritySection,
  DangerZone,
} from '@components/profile';
import { ROUTES } from '@lib/constants';

/**
 * Profile Page Component
 *
 * Complete profile management with:
 * - Profile header with avatar
 * - Editable personal information
 * - Statistics panel with charts
 * - Security settings
 * - Danger zone (account deletion)
 */
export function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={ROUTES.dashboard}
              className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span>العودة للرئيسية</span>
            </Link>
            <h1 className="text-xl font-bold text-neutral-900">الملف الشخصي</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <ProfileHeader onEdit={() => setIsEditing(true)} />

        <PersonalInfoForm
          isEditing={isEditing}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />

        <StatisticsPanel />

        <SecuritySection />

        <DangerZone />
      </main>
    </div>
  );
}

export default ProfilePage;
