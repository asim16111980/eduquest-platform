/**
 * @file User Management
 * @description Admin user management with search, sort, filter, and CRUD
 * @module UserManagement
 */

import { useState } from 'react';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import type { UserStage } from '../../types';

interface User {
  id: string;
  fullName: string;
  arabicName: string;
  email: string;
  stage: UserStage;
  grade: number;
  points: number;
  registeredAt: string;
  status: 'active' | 'inactive';
}

// Mock data
const mockUsers: User[] = [
  { id: '1', fullName: 'Ahmed Mohamed', arabicName: 'أحمد محمد', email: 'ahmed@example.com', stage: 'primary', grade: 5, points: 450, registeredAt: '2025-01-15', status: 'active' },
  { id: '2', fullName: 'Sara Ahmed', arabicName: 'سارة أحمد', email: 'sara@example.com', stage: 'preparatory', grade: 8, points: 780, registeredAt: '2025-02-20', status: 'active' },
  { id: '3', fullName: 'Mohamed Ali', arabicName: 'محمد علي', email: 'mohamed@example.com', stage: 'secondary', grade: 11, points: 320, registeredAt: '2025-03-10', status: 'inactive' },
];

export default function UserManagement() {
  const [users] = useState<User[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.arabicName.includes(searchQuery) || user.email.includes(searchQuery);
    const matchesStage = selectedStage === 'all' || user.stage === selectedStage;
    const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus;
    return matchesSearch && matchesStage && matchesStatus;
  });

  const toggleUser = (id: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedUsers(newSelected);
  };

  const toggleAll = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map((u) => u.id)));
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="بحث بالاسم أو البريد..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 min-w-64 px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          className="px-4 py-2 border border-neutral-300 rounded-lg"
        >
          <option value="all">جميع المراحل</option>
          <option value="primary">الابتدائية</option>
          <option value="preparatory">الإعدادية</option>
          <option value="secondary">الثانوية</option>
        </select>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-4 py-2 border border-neutral-300 rounded-lg"
        >
          <option value="all">الحالة</option>
          <option value="active">نشط</option>
          <option value="inactive">غير نشط</option>
        </select>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.size > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-3 flex items-center gap-3">
          <span className="text-sm text-primary-700">
            تم تحديد {selectedUsers.size} مستخدم
          </span>
          <Button variant="outline" size="sm">تصدير CSV</Button>
          <Button variant="outline" size="sm">إرسال إعلان</Button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="p-4 text-right">
                <input
                  type="checkbox"
                  checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border-neutral-300"
                />
              </th>
              <th className="p-4 text-right font-medium text-neutral-700">الاسم</th>
              <th className="p-4 text-right font-medium text-neutral-700">البريد</th>
              <th className="p-4 text-right font-medium text-neutral-700">المرحلة</th>
              <th className="p-4 text-right font-medium text-neutral-700">الصف</th>
              <th className="p-4 text-right font-medium text-neutral-700">النقاط</th>
              <th className="p-4 text-right font-medium text-neutral-700">تاريخ التسجيل</th>
              <th className="p-4 text-right font-medium text-neutral-700">الحالة</th>
              <th className="p-4 text-right font-medium text-neutral-700">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className={cn(
                  'border-b border-neutral-100 hover:bg-neutral-50',
                  selectedUsers.has(user.id) && 'bg-primary-50'
                )}
              >
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={selectedUsers.has(user.id)}
                    onChange={() => toggleUser(user.id)}
                    className="w-4 h-4 rounded border-neutral-300"
                  />
                </td>
                <td className="p-4">
                  <div>
                    <p className="font-medium">{user.arabicName}</p>
                    <p className="text-sm text-neutral-500">{user.fullName}</p>
                  </div>
                </td>
                <td className="p-4 text-neutral-600" dir="ltr">{user.email}</td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-neutral-100 rounded text-sm">
                    {user.stage === 'primary' ? 'الابتدائية' : user.stage === 'preparatory' ? 'الإعدادية' : 'الثانوية'}
                  </span>
                </td>
                <td className="p-4 text-neutral-600">الصف {user.grade}</td>
                <td className="p-4 font-medium text-primary-600">{user.points}</td>
                <td className="p-4 text-neutral-600">{user.registeredAt}</td>
                <td className="p-4">
                  <span
                    className={cn(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      user.status === 'active'
                        ? 'bg-success-100 text-success-700'
                        : 'bg-neutral-100 text-neutral-600'
                    )}
                  >
                    {user.status === 'active' ? 'نشط' : 'غير نشط'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">عرض</Button>
                    <Button variant="outline" size="sm">تعديل</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            لا توجد مستخدمين مطابقين للبحث
          </div>
        )}
      </div>
    </div>
  );
}
