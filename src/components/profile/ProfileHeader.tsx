/**
 * @file Profile Header
 * @description Profile header with avatar, name, and member since
 * @module ProfileHeader
 */

import { useState } from 'react';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';
import { STAGES } from '@lib/constants';
import { cn } from '@lib/utils';
import { supabase } from '@lib/supabase';
import Button from '@components/ui/Button';

interface ProfileHeaderProps {
  onEdit: () => void;
}

export function ProfileHeader({ onEdit }: ProfileHeaderProps) {
  const { user } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  if (!user) return null;

  const stageName = STAGES[user.stage as keyof typeof STAGES]?.label || '';
  const memberSince = new Date(user.createdAt || Date.now()).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toastError('خطأ', 'يرجى اختيار ملف صورة صالح');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toastError('خطأ', 'حجم الصورة يجب أن يكون أقل من 2 ميجابايت');
      return;
    }

    setIsUploading(true);

    try {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update user profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl } as never)
        .eq('id', user.id);

      if (updateError) throw updateError;

      // Update local auth store
      const { useAuthStore } = await import('@store/authStore');
      useAuthStore.getState().updateProfile({ avatarUrl: urlData.publicUrl });

      toastSuccess('تم', 'تم تحديث الصورة الشخصية بنجاح');
    } catch (err) {
      toastError('خطأ', err instanceof Error ? err.message : 'فشل تحديث الصورة الشخصية');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="bg-white rounded-xl border border-neutral-200 p-6 mb-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Avatar */}
        <div className="relative">
          <div
            className={cn(
              'w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-600',
              'flex items-center justify-center text-white text-3xl font-bold',
              'shadow-lg'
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

          {/* Upload button */}
          <label
            className={cn(
              'absolute bottom-0 left-0 w-8 h-8 bg-white rounded-full',
              'border border-neutral-200 flex items-center justify-center',
              'cursor-pointer hover:bg-neutral-50 shadow-sm',
              isUploading && 'opacity-50'
            )}
          >
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              disabled={isUploading}
            />
            {isUploading ? (
              <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            )}
          </label>
        </div>

        {/* Info */}
        <div className="flex-1 text-center sm:text-right">
          <h1 className="text-2xl font-display font-bold text-neutral-900 mb-1">
            {user.arabicName}
          </h1>
          <p className="text-neutral-600 mb-2">
            الصف {user.grade} — {stageName}
          </p>
          <p className="text-sm text-neutral-500">
            عضو منذ {memberSince}
          </p>
        </div>

        {/* Edit button */}
        <Button variant="outline" onClick={onEdit}>
          تعديل الملف
        </Button>
      </div>
    </section>
  );
}

export default ProfileHeader;
