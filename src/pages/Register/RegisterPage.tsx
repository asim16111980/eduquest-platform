/**
 * @file Register Page
 * @description User registration with React Hook Form + Zod validation
 * @module RegisterPage
 */

import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AuthLayout, AuthDivider, AuthSocialButton } from '@components/layout/AuthLayout';
import FormField from '@components/forms/FormField';
import PasswordInput from '@components/forms/PasswordInput';
import { PasswordRequirements } from '@components/forms/PasswordRequirements';
import { TermsCheckbox } from '@components/forms/TermsCheckbox';
import Button from '@components/ui/Button';
import { FormErrorList } from '@components/ui/FormError';

import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';

import { ROUTES, STAGES } from '@lib/constants';
import {
  registerSchema,
  type RegisterInput,
  translateAuthError,
} from '@lib/validationSchemas';

import type { UserStage, UserGrade } from '../../types';

// ============================================================================
// Grade Options Generator
// ============================================================================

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

function getGradeOptions(stage?: UserStage): { value: number; label: string }[] {
  if (!stage || !(stage in STAGES)) return [];

  const stageData = STAGES[stage as keyof typeof STAGES];
  return stageData.grades.map((grade) => ({
    value: grade,
    label: gradeLabels[grade] || `الصف ${grade}`,
  }));
}

function getStageOptions(): { value: UserStage; label: string }[] {
  return [
    { value: 'primary', label: 'المرحلة الابتدائية' },
    { value: 'preparatory', label: 'المرحلة الإعدادية' },
    { value: 'secondary', label: 'المرحلة الثانوية' },
  ];
}

// ============================================================================
// Register Page Component
// ============================================================================

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, signInWithGoogle, checkEmailExists, isLoading } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [emailChecking, setEmailChecking] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [selectedStage, setSelectedStage] = useState<UserStage | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors, isValid },
    trigger,
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      arabicName: '',
      email: '',
      stage: '',
      grade: 0,
      password: '',
      confirmPassword: '',
      termsAccepted: false,
    },
  });

  const watchedPassword = watch('password');
  const watchedStage = watch('stage');
  const watchedEmail = watch('email');

  // Update selectedStage when stage changes
  useEffect(() => {
    if (watchedStage) {
      setSelectedStage(watchedStage as UserStage);
    }
  }, [watchedStage]);

  // Reset grade when stage changes
  useEffect(() => {
    if (selectedStage && selectedStage in STAGES) {
      const stageData = STAGES[selectedStage as keyof typeof STAGES];
      const firstGrade = stageData.grades[0];
      setValue('grade', firstGrade as UserGrade);
    }
  }, [selectedStage, setValue]);

  // Debounced email check
  const checkEmail = useCallback(
    async (email: string) => {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

      setEmailChecking(true);
      setEmailError(null);

      try {
        const exists = await checkEmailExists(email);
        if (exists) {
          setEmailError('هذا البريد الإلكتروني مسجّل بالفعل. هل تريد تسجيل الدخول؟');
          setError('email', { message: 'البريد الإلكتروني مسجل بالفعل' });
        } else {
          clearErrors('email');
        }
      } catch {
        // Silent fail - user can still submit
      } finally {
        setEmailChecking(false);
      }
    },
    [checkEmailExists, setError, clearErrors]
  );

  // Debounce email check
  useEffect(() => {
    const timer = setTimeout(() => {
      if (watchedEmail) {
        checkEmail(watchedEmail);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [watchedEmail, checkEmail]);

  const onSubmit = async (data: RegisterInput) => {
    setFormError(null);
    setIsSubmitted(true);

    try {
      const result = await registerUser({
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        fullName: data.fullName,
        arabicName: data.arabicName,
        stage: data.stage as UserStage,
        grade: data.grade as UserGrade,
      });

      if (result.success) {
        toastSuccess(
          'تم إنشاء حسابك بنجاح!',
          'يرجى التحقق من بريدك الإلكتروني لتفعيل الحساب'
        );
        navigate(ROUTES.dashboard, { replace: true });
      } else {
        const translatedError = translateAuthError(result.error || '');
        setFormError(translatedError);
        toastError('حدث خطأ', translatedError);
      }
    } catch (error) {
      const translatedError = translateAuthError(error as Error);
      setFormError(translatedError);
      toastError('حدث خطأ', translatedError);
    }
  };

  const handleGoogleSignUp = async () => {
    setFormError(null);
    const result = await signInWithGoogle();
    if (!result.success) {
      const translatedError = translateAuthError(result.error || '');
      setFormError(translatedError);
      toastError('حدث خطأ', translatedError);
    }
  };

  const stageOptions = getStageOptions();
  const gradeOptions = getGradeOptions(selectedStage);

  return (
    <AuthLayout
      title="إنشاء حساب جديد"
      subtitle="انضم إلى EduQuest وابدأ رحلة التعلم الممتعة"
      footer={
        <p className="text-neutral-600">
          لديك حساب بالفعل؟{' '}
          <Link
            to={ROUTES.login}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            تسجيل الدخول
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Form-level errors */}
        {formError && (
          <FormErrorList
            errors={[formError]}
            title="حدث خطأ أثناء إنشاء الحساب"
          />
        )}

        {/* Arabic Name */}
        <div>
          <FormField
            id="arabicName"
            label="الاسم بالكامل باللغة العربية"
            placeholder="أحمد محمد عبدالرحمن"
            dir="rtl"
            error={errors.arabicName?.message}
            {...register('arabicName')}
          />
        </div>

        {/* Full Name (English/Latin) */}
        <div>
          <FormField
            id="fullName"
            label="الاسم بالإنجليزي أو الأحرف اللاتينية"
            placeholder="Ahmed Mohamed"
            dir="ltr"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
        </div>

        {/* Email */}
        <div>
          <FormField
            id="email"
            label="البريد الإلكتروني"
            type="email"
            placeholder="example@domain.com"
            dir="ltr"
            error={errors.email?.message || emailError || undefined}
            {...register('email', {
              onBlur: () => trigger('email'),
            })}
          />
          {emailChecking && (
            <p className="mt-1 text-sm text-neutral-500 flex items-center gap-1">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              جاري التحقق...
            </p>
          )}
          {emailError && !emailChecking && (
            <p className="mt-2 text-sm text-danger-600">
              {emailError}{' '}
              <Link
                to={ROUTES.login}
                className="underline font-medium hover:text-danger-700"
              >
                تسجيل الدخول
              </Link>
            </p>
          )}
        </div>

        {/* Stage and Grade */}
        <div className="grid grid-cols-2 gap-4">
          {/* Stage Select */}
          <div>
            <label
              htmlFor="stage"
              className="block text-sm font-medium text-neutral-700 mb-1.5"
            >
              المرحلة الدراسية
            </label>
            <select
              id="stage"
              {...register('stage')}
              className={`input-base appearance-none cursor-pointer bg-[url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-left-[1rem] pl-10 ${
                errors.stage ? 'border-danger-500 focus:ring-danger-500' : ''
              }`}
              aria-invalid={!!errors.stage}
              aria-describedby={errors.stage ? 'stage-error' : undefined}
            >
              <option value="">اختر المرحلة...</option>
              {stageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.stage && (
              <p id="stage-error" className="mt-1.5 text-sm text-danger-600">
                {errors.stage.message}
              </p>
            )}
          </div>

          {/* Grade Select */}
          <div>
            <label
              htmlFor="grade"
              className="block text-sm font-medium text-neutral-700 mb-1.5"
            >
              الصف الدراسي
            </label>
            <select
              id="grade"
              {...register('grade', { valueAsNumber: true })}
              disabled={!selectedStage}
              className={`input-base appearance-none cursor-pointer bg-[url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")] bg-[length:1.25rem_1.25rem] bg-no-repeat bg-left-[1rem] pl-10 ${
                errors.grade ? 'border-danger-500 focus:ring-danger-500' : ''
              } ${!selectedStage ? 'bg-neutral-100 cursor-not-allowed' : ''}`}
              aria-invalid={!!errors.grade}
              aria-describedby={errors.grade ? 'grade-error' : undefined}
            >
              <option value="">{selectedStage ? 'اختر الصف...' : 'اختر المرحلة أولاً'}</option>
              {gradeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.grade && (
              <p id="grade-error" className="mt-1.5 text-sm text-danger-600">
                {errors.grade.message}
              </p>
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <PasswordInput
                id="password"
                label="كلمة المرور"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  if (isSubmitted) trigger('confirmPassword');
                }}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => {
                  setIsPasswordFocused(false);
                  field.onBlur();
                }}
                error={errors.password?.message}
                placeholder="••••••••"
                required
              />
            )}
          />
          <PasswordRequirements
            password={watchedPassword}
            isVisible={isPasswordFocused || watchedPassword.length > 0}
          />
        </div>

        {/* Confirm Password */}
        <div>
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <PasswordInput
                id="confirmPassword"
                label="تأكيد كلمة المرور"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  if (isSubmitted) trigger('confirmPassword');
                }}
                onBlur={field.onBlur}
                error={errors.confirmPassword?.message}
                placeholder="••••••••"
                required
              />
            )}
          />
        </div>

        {/* Terms Checkbox */}
        <div className="pt-2">
          <Controller
            name="termsAccepted"
            control={control}
            render={({ field }) => (
              <TermsCheckbox
                checked={field.value}
                onChange={(checked) => {
                  field.onChange(checked);
                  if (isSubmitted) trigger('termsAccepted');
                }}
                error={errors.termsAccepted?.message}
                disabled={isLoading}
              />
            )}
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!isValid || isLoading || !!emailError}
        >
          {isLoading ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب'}
        </Button>
      </form>

      <AuthDivider text="أو" />

      {/* Social signup */}
      <div>
        <AuthSocialButton
          provider="google"
          onClick={handleGoogleSignUp}
          disabled={isLoading}
          label="الدخول بحساب Google"
        />
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;
