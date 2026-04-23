/**
 * @file Forgot Password Page
 * @description Request password reset with email validation
 * @module ForgotPasswordPage
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AuthLayout } from '@components/layout/AuthLayout';
import FormField from '@components/forms/FormField';
import Button from '@components/ui/Button';
import { FormErrorList } from '@components/ui/FormError';

import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';

import { ROUTES } from '@lib/constants';
import { forgotPasswordSchema, type ForgotPasswordInput, translateAuthError } from '@lib/validationSchemas';

// ============================================================================
// Forgot Password Page Component
// ============================================================================

export function ForgotPasswordPage() {
  const { resetPassword, isLoading } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setFormError(null);

    try {
      const result = await resetPassword(data.email);

      if (result.success) {
        setSubmittedEmail(data.email);
        setIsSuccess(true);
        toastSuccess(
          'تم إرسال رابط إعادة التعيين',
          `تحقق من بريدك الإلكتروني ${data.email}`
        );
      } else {
        const translatedError = translateAuthError(result.error || '');
        setFormError(translatedError);
        toastError('فشل الإرسال', translatedError);
      }
    } catch (error) {
      const translatedError = translateAuthError(error as Error);
      setFormError(translatedError);
      toastError('فشل الإرسال', translatedError);
    }
  };

  // Success state
  if (isSuccess) {
    return (
      <AuthLayout
        title="تحقق من بريدك الإلكتروني"
        subtitle=""
        showBackLink={false}
        footer={
          <Link
            to={ROUTES.login}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            العودة إلى تسجيل الدخول
          </Link>
        }
      >
        <div className="text-center space-y-6">
          {/* Success icon */}
          <div className="mx-auto w-16 h-16 bg-success-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-success-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-medium text-neutral-900">
              تم إرسال رابط إعادة التعيين
            </h3>
            <p className="text-neutral-600">
              تم إرسال رابط إعادة تعيين كلمة المرور إلى{' '}
              <span className="font-medium text-neutral-900">{submittedEmail}</span>
            </p>
            <p className="text-sm text-neutral-500">
              تحقق من صندوق الوارد والبريد غير الهام
            </p>
          </div>

          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 text-sm text-primary-800">
            <p>
              لم تستلم البريد؟ تحقق من مجلد البريد غير المرغوب فيه أو{' '}
              <button
                onClick={() => setIsSuccess(false)}
                className="underline font-medium hover:text-primary-900"
              >
                المحاولة مرة أخرى
              </button>
            </p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // Form state
  return (
    <AuthLayout
      title="نسيت كلمة المرور؟"
      subtitle="أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة التعيين"
      footer={
        <p className="text-neutral-600">
          تذكرت كلمة المرور؟{' '}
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
            title="حدث خطأ"
          />
        )}

        {/* Email field */}
        <div>
          <FormField
            id="email"
            label="البريد الإلكتروني"
            type="email"
            placeholder="example@domain.com"
            dir="ltr"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!isValid || isLoading}
        >
          {isLoading ? 'جارٍ الإرسال...' : 'إرسال رابط إعادة التعيين'}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
