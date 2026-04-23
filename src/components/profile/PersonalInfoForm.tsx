/**
 * @file Personal Info Form
 * @description Editable personal information form for profile
 * @module PersonalInfoForm
 */

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';
import { STAGES } from '@lib/constants';
import { cn } from '@lib/utils';
import FormField from '@components/forms/FormField';
import Button from '@components/ui/Button';
import type { UserStage, UserGrade } from '../../types';

const personalInfoSchema = z.object({
  fullName: z.string().min(3, 'الاسم يجب أن يكون 3 أحرف على الأقل').max(50),
  arabicName: z.string().min(5, 'الاسم العربي يجب أن يكون 5 أحرف على الأقل'),
  stage: z.enum(['primary', 'preparatory', 'secondary']),
  grade: z.number().min(1).max(12),
});

type PersonalInfoInput = z.infer<typeof personalInfoSchema>;

interface PersonalInfoFormProps {
  isEditing: boolean;
  onCancel: () => void;
  onSaved: () => void;
}

const gradeLabels: Record<number, string> = {
  1: 'الصف الأول',
  2: 'الصف الثاني',
  3: 'الصف الثالث',
  4: 'الصف الرابع',
  5: 'الصف الخامس',
  6: 'الصف السادس',
  7: 'الصف الأول الإعدادي',
  8: 'الصف الثاني الإعدادي',
  9: 'الصف الثالث الإعدادي',
  10: 'الصف الأول الثانوي',
  11: 'الصف الثاني الثانوي',
  12: 'الصف الثالث الثانوي',
};

export function PersonalInfoForm({ isEditing, onCancel, onSaved }: PersonalInfoFormProps) {
  const { user, updateProfile } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoInput>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      arabicName: user?.arabicName || '',
      stage: (user?.stage as UserStage) || 'primary',
      grade: user?.grade || 1,
    },
  });

  const selectedStage = watch('stage');

  // Update grade options when stage changes
  useEffect(() => {
    if (selectedStage && selectedStage in STAGES) {
      const stageData = STAGES[selectedStage as keyof typeof STAGES];
      const firstGrade = stageData.grades[0];
      setValue('grade', firstGrade as UserGrade);
    }
  }, [selectedStage, setValue]);

  const onSubmit = async (data: PersonalInfoInput) => {
    try {
      await updateProfile({
        fullName: data.fullName,
        arabicName: data.arabicName,
        stage: data.stage,
        grade: data.grade as UserGrade,
      });
      toastSuccess('تم الحفظ', 'تم تحديث المعلومات الشخصية بنجاح');
      onSaved();
    } catch {
      toastError('خطأ', 'فشل تحديث المعلومات الشخصية');
    }
  };

  const getGradeOptions = () => {
    if (!selectedStage || !(selectedStage in STAGES)) return [];
    const stageData = STAGES[selectedStage as keyof typeof STAGES];
    return stageData.grades.map((grade) => ({
      value: grade,
      label: gradeLabels[grade] || `الصف ${grade}`,
    }));
  };

  return (
    <section className="bg-white rounded-xl border border-neutral-200 p-6 mb-6">
      <h2 className="text-lg font-bold text-neutral-900 mb-4">المعلومات الشخصية</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <FormField
          id="fullName"
          label="الاسم بالإنجليزي"
          placeholder="Ahmed Mohamed"
          dir="ltr"
          disabled={!isEditing}
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        {/* Arabic Name */}
        <FormField
          id="arabicName"
          label="الاسم بالعربية"
          placeholder="أحمد محمد"
          dir="rtl"
          disabled={!isEditing}
          error={errors.arabicName?.message}
          {...register('arabicName')}
        />

        {/* Email (Read-only) */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            البريد الإلكتروني
          </label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-500"
          />
          <p className="mt-1 text-xs text-neutral-500">
            لا يمكن تغيير البريد الإلكتروني
          </p>
        </div>

        {/* Stage and Grade */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              المرحلة الدراسية
            </label>
            <select
              {...register('stage')}
              disabled={!isEditing}
              className={cn(
                'input-base',
                !isEditing && 'bg-neutral-50 text-neutral-500'
              )}
            >
              <option value="primary">المرحلة الابتدائية</option>
              <option value="preparatory">المرحلة الإعدادية</option>
              <option value="secondary">المرحلة الثانوية</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              الصف الدراسي
            </label>
            <select
              {...register('grade', { valueAsNumber: true })}
              disabled={!isEditing}
              className={cn(
                'input-base',
                !isEditing && 'bg-neutral-50 text-neutral-500'
              )}
            >
              {getGradeOptions().map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action buttons */}
        {isEditing && (
          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" variant="primary" loading={isSubmitting}>
              حفظ التغييرات
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              إلغاء
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}

export default PersonalInfoForm;
