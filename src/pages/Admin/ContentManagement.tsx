/**
 * @file Content Management
 * @description Admin content management for subjects, badges, announcements
 * @module ContentManagement
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import { SUBJECTS } from '@lib/constants';

interface Announcement {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  createdAt: string;
}

const mockAnnouncements: Announcement[] = [
  { id: '1', title: 'ترحيب بالطلاب الجدد', content: 'مرحباً بكم في منصة EduQuest!', isActive: true, createdAt: '2025-01-01' },
  { id: '2', title: 'إضافة ألعاب جديدة', content: 'تم إضافة 10 ألعاب جديدة في مادة العلوم', isActive: true, createdAt: '2025-02-15' },
];

export default function ContentManagement() {
  const [activeTab, setActiveTab] = useState<'subjects' | 'badges' | 'announcements'>('announcements');
  const [announcements] = useState<Announcement[]>(mockAnnouncements);

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-200 pb-2">
        {[
          { id: 'announcements' as const, label: 'الإعلانات' },
          { id: 'subjects' as const, label: 'المواد' },
          { id: 'badges' as const, label: 'الشارات' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-lg font-medium text-sm transition-colors',
              activeTab === tab.id
                ? 'bg-primary-100 text-primary-700'
                : 'text-neutral-600 hover:bg-neutral-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Announcements */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-neutral-900">الإعلانات النشطة</h3>
            <Button variant="primary" size="sm">+ إعلان جديد</Button>
          </div>

          {announcements.map((announcement) => (
            <div key={announcement.id} className="bg-white rounded-xl border border-neutral-200 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-bold text-neutral-900">{announcement.title}</h4>
                    {announcement.isActive && (
                      <span className="px-2 py-0.5 bg-success-100 text-success-700 text-xs rounded-full">
                        نشط
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-600">{announcement.content}</p>
                  <p className="text-sm text-neutral-500 mt-2">{announcement.createdAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">تعديل</Button>
                  <Button variant="outline" size="sm">حذف</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subjects */}
      {activeTab === 'subjects' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(SUBJECTS).map(([key, subject]) => (
            <div key={key} className="bg-white rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{subject.icon}</span>
                <div>
                  <h4 className="font-bold text-neutral-900">{subject.label}</h4>
                  <p className="text-sm text-neutral-500">{subject.labelEn}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" fullWidth>تعديل</Button>
                <Button variant="outline" size="sm" fullWidth>إحصائيات</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Badges */}
      {activeTab === 'badges' && (
        <div className="text-center py-12 text-neutral-500">
          إدارة الشارات (قيد التطوير)
        </div>
      )}
    </div>
  );
}
