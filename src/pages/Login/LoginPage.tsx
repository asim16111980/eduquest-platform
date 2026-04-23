/**
 * @file Login Page
 * @description User login with React Hook Form + Zod validation
 * @module LoginPage
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { AuthLayout, AuthSocialButton } from '@components/layout/AuthLayout';
import FormField from '@components/forms/FormField';
import PasswordInput from '@components/forms/PasswordInput';
import Button from '@components/ui/Button';
import { FormErrorList } from '@components/ui/FormError';

import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';

import { ROUTES } from '@lib/constants';
import { loginSchema, translateAuthError as translateError } from '@lib/validationSchemas';

// ============================================================================
// Login Page Component
// ============================================================================

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, signInWithGoogle, resendVerificationEmail, isLoading } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [formError, setFormError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showResend, setShowResend] = useState(false);
  const [resendEmail, setResendEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  // Get return URL from location state or default to dashboard
  const from = (location.state as { from?: Location })?.from?.pathname || ROUTES.dashboard;

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const remainingAttempts = Math.max(0, 5 - failedAttempts);

  const onSubmit = async (data: { email: string; password: string; rememberMe?: boolean }) => {
    setFormError(null);
    setShowResend(false);

    try {
      const result = await login({
        email: data.email,
        password: data.password,
      });

      if (result.success) {
        // Reset failed attempts on success
        setFailedAttempts(0);
        toastSuccess('تم تسجيل الدخول بنجاح', 'مرحباً بعودتك!');
        navigate(from, { replace: true });
      } else {
        // Increment failed attempts
        setFailedAttempts((prev) => prev + 1);

        // Check for specific errors
        const errorMessage = result.error?.toLowerCase() || '';
        const translatedError = translateError(result.error || '');

        // Handle email not confirmed
        if (errorMessage.includes('email') && errorMessage.includes('confirmed')) {
          setShowResend(true);
          setResendEmail(data.email);
        }

        setFormError(translatedError);
        toastError('فشل تسجيل الدخول', translatedError);
      }
    } catch (error) {
      const translatedError = error instanceof Error ? error.message : translateError(null);
      setFormError(translatedError);
      setFailedAttempts((prev) => prev + 1);
      toastError('فشل تسجيل الدخول', translatedError);
    }
  };

  const handleGoogleLogin = async () => {
    setFormError(null);
    const result = await signInWithGoogle();
    if (!result.success) {
      const translatedError = translateError(result.error || '');
      setFormError(translatedError);
      toastError('فشل تسجيل الدخول', translatedError);
    }
  };

  const handleResendVerification = async () => {
    if (!resendEmail) return;

    setIsResending(true);
    const result = await resendVerificationEmail(resendEmail);

    if (result.success) {
      toastSuccess('تم إرسال رابط التحقق', 'تحقق من بريدك الإلكتروني');
      setShowResend(false);
    } else {
      toastError('فشل الإرسال', result.error || 'حدث خطأ أثناء إرسال رابط التحقق');
    }

    setIsResending(false);
  };

  return (
    <AuthLayout
      title="تسجيل الدخول"
      subtitle="مرحباً بعودتك! سجل الدخول للمتابعة"
      footer={
        <p className="text-neutral-600">
          ليس لديك حساب؟{' '}
          <Link
            to={ROUTES.register}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            إنشاء حساب جديد مجاناً
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Form-level errors */}
        {formError && (
          <div className="space-y-3">
            <FormErrorList
              errors={[formError]}
              title="حدث خطأ أثناء تسجيل الدخول"
            />

            {/* Resend verification button */}
            {showResend && (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 text-center">
                <p className="text-sm text-primary-800 mb-2">
                  لم تستلم بريد التحقق؟
                </p>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={isResending}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium underline disabled:opacity-50"
                >
                  {isResending ? 'جاري الإرسال...' : 'إعادة إرسال رابط التحقق'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Failed attempts warning */}
        {failedAttempts >= 3 && remainingAttempts > 0 && remainingAttempts < 5 && (
          <div
            className="bg-warning-50 border border-warning-200 rounded-lg p-3 text-sm text-warning-800 flex items-center gap-2"
            role="alert"
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>
              تنبيه: لديك {remainingAttempts} محاولات متبقية قبل تأخير الدخول المؤقت
            </span>
          </div>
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

        {/* Password field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-neutral-700"
            >
              كلمة المرور
            </label>
            <Link
              to={ROUTES.forgotPassword}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              نسيت كلمة المرور؟
            </Link>
          </div>
          <PasswordInput
            label=""
            {...register('password')}
            error={errors.password?.message}
            placeholder="••••••••"
            required
          />
        </div>

        {/* Remember me */}
        <div className="flex items-center">
          <input
            id="rememberMe"
            type="checkbox"
            {...register('rememberMe')}
            className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
          />
          <label
            htmlFor="rememberMe"
            className="mr-2 text-sm text-neutral-600"
          >
            تذكّرني لمدة 30 يوماً
          </label>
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
          {isLoading ? 'جارٍ التحقق...' : 'تسجيل الدخول'}
        </Button>
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="px-4 bg-white text-sm text-neutral-500">أو</span>
        </div>
      </div>

      {/* Social login */}
      <div>
        <AuthSocialButton
          provider="google"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          label="الدخول بحساب Google"
        />
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
