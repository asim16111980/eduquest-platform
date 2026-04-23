/**
 * @file Security Section
 * @description Security settings for profile page
 * @module SecuritySection
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';
import PasswordInput from '@components/forms/PasswordInput';
import Button from '@components/ui/Button';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'يرجى إدخال كلمة المرور الحالية'),
    newPassword: z
      .string()
      .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
      .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير')
      .regex(/[0-9]/, 'يجب أن تحتوي على رقم')
      .regex(/[^A-Za-z0-9]/, 'يجب أن تحتوي على رمز خاص'),
    confirmPassword: z.string().min(1, 'يرجى تأكيد كلمة المرور'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

type PasswordInput = z.infer<typeof passwordSchema>;

export function SecuritySection() {
  const { updatePassword, logout } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmitPassword = async (data: PasswordInput) => {
    try {
      const result = await updatePassword(data.newPassword);
      if (result.success) {
        toastSuccess('تم', 'تم تغيير كلمة المرور بنجاح');
        reset();
        setShowPasswordForm(false);
      } else {
        toastError('خطأ', result.error || 'فشل تغيير كلمة المرور');
      }
    } catch {
      toastError('خطأ', 'حدث خطأ غير متوقع');
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      await logout();
      toastSuccess('تم', 'تم تسجيل الخروج من جميع الأجهزة');
      window.location.href = '/login';
    } catch {
      toastError('خطأ', 'فشل تسجيل الخروج');
    }
  };

  return (
    <section className="bg-white rounded-xl border border-neutral-200 p-6 mb-6">
      <h2 className="text-lg font-bold text-neutral-900 mb-4">الأمان</h2>

      <div className="space-y-4">
        {/* Change Password */}
        <div className="border-b border-neutral-100 pb-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-medium text-neutral-900">تغيير كلمة المرور</h3>
              <p className="text-sm text-neutral-600">قم بتحديث كلمة المرور الخاصة بك</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
            >
              {showPasswordForm ? 'إلغاء' : 'تغيير'}
            </Button>
          </div>

          {showPasswordForm && (
            <form
              onSubmit={handleSubmit(onSubmitPassword)}
              className="mt-4 space-y-4 bg-neutral-50 p-4 rounded-lg"
            >
              <PasswordInput
                label="كلمة المرور الحالية"
                placeholder="••••••••"
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />

              <PasswordInput
                label="كلمة المرور الجديدة"
                placeholder="••••••••"
                error={errors.newPassword?.message}
                {...register('newPassword')}
              />

              <PasswordInput
                label="تأكيد كلمة المرور الجديدة"
                placeholder="••••••••"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <div className="flex items-center gap-3 pt-2">
                <Button type="submit" variant="primary" loading={isSubmitting}>
                  تحديث كلمة المرور
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Logout All Devices */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-neutral-900">تسجيل الخروج من جميع الأجهزة</h3>
            <p className="text-sm text-neutral-600">سيتم تسجيل خروجك من جميع الأجهزة الأخرى</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogoutAllDevices}>
            تسجيل الخروج
          </Button>
        </div>
      </div>
    </section>
  );
}

export default SecuritySection;
