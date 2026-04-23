/**
 * @file AuthLayout component
 * @description Split layout for authentication pages with decorative left panel
 * @module AuthLayout
 */

import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@lib/utils';
import { ROUTES } from '@lib/constants';

/**
 * Floating card for decorative animation
 */
function FloatingCard({
  icon,
  label,
  color,
  delay,
  position,
}: {
  icon: string;
  label: string;
  color: string;
  delay: string;
  position: { top?: string; bottom?: string; left?: string; right?: string };
}) {
  return (
    <div
      className={cn(
        'absolute bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-float',
        'animate-float cursor-default select-none',
        color
      )}
      style={{
        ...position,
        animationDelay: delay,
      }}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <span className="font-medium text-neutral-800">{label}</span>
      </div>
    </div>
  );
}

export interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  footer?: ReactNode;
  showBackLink?: boolean;
}

/**
 * AuthLayout component
 *
 * Split layout with decorative left panel (40%) and form area (60%).
 * Left panel includes branding, floating subject cards, and testimonial.
 * Right panel contains the centered form card.
 *
 * @example
 * ```tsx
 * <AuthLayout
 *   title="تسجيل الدخول"
 *   subtitle="مرحباً بعودتك!"
 *   footer={<p>ليس لديك حساب؟ <Link to="/register">سجل الآن</Link></p>}
 * >
 *   <LoginForm />
 * </AuthLayout>
 * ```
 */
export function AuthLayout({
  children,
  title,
  subtitle,
  footer,
  showBackLink = true,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Decorative (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-[40%] relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Content container */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          {/* Header */}
          <div>
            <Link
              to={ROUTES.home}
              className="flex items-center gap-3 hover:opacity-90 transition-opacity"
            >
              <span className="text-5xl">🎮</span>
              <div>
                <h1 className="font-display font-bold text-3xl">EduQuest</h1>
                <p className="text-white/80 text-sm">تعلم باللعب</p>
              </div>
            </Link>
          </div>

          {/* Floating cards */}
          <div className="relative flex-1 my-8">
            <FloatingCard
              icon="📐"
              label="الرياضيات"
              color="border-l-4 border-blue-500"
              delay="0s"
              position={{ top: '10%', right: '10%' }}
            />
            <FloatingCard
              icon="🔬"
              label="العلوم"
              color="border-l-4 border-teal-500"
              delay="1s"
              position={{ top: '35%', left: '5%' }}
            />
            <FloatingCard
              icon="📖"
              label="اللغة العربية"
              color="border-l-4 border-green-500"
              delay="2s"
              position={{ bottom: '30%', right: '5%' }}
            />
            <FloatingCard
              icon="🌐"
              label="الإنجليزية"
              color="border-l-4 border-purple-500"
              delay="1.5s"
              position={{ bottom: '10%', left: '15%' }}
            />
          </div>

          {/* Testimonial */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
            <blockquote className="text-white/90 text-lg leading-relaxed mb-4">
              "EduQuest غيرت طريقة تعلمي تماماً! الألعاب التفاعلية جعلت الدراسة ممتعة وأصبحت أتطلع لكل درس جديد."
            </blockquote>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg">
                👦
              </div>
              <div>
                <p className="font-medium text-white">أحمد محمد</p>
                <p className="text-sm text-white/70">طالب في الصف الخامس الابتدائي</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form Area */}
      <div className="flex-1 flex flex-col bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        {/* Back to home link */}
        {showBackLink && (
          <div className="p-4 sm:p-6">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-2 text-neutral-600 hover:text-primary-600 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span>العودة للرئيسية</span>
            </Link>
          </div>
        )}

        {/* Form container */}
        <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-12">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            {/* Mobile logo (visible only on small screens) */}
            <div className="lg:hidden text-center mb-8">
              <Link
                to={ROUTES.home}
                className="inline-flex items-center gap-3"
              >
                <span className="text-4xl">🎮</span>
                <div className="text-right">
                  <span className="font-display font-bold text-2xl text-neutral-900 block">
                    EduQuest
                  </span>
                  <span className="text-neutral-500 text-sm">تعلم باللعب</span>
                </div>
              </Link>
            </div>

            {/* Title and subtitle */}
            {title && (
              <h2 className="text-3xl font-display font-bold text-neutral-900 text-center">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-center text-neutral-600">{subtitle}</p>
            )}

            {/* Form card */}
            <div className="mt-8 bg-white py-8 px-6 rounded-xl shadow-float border border-neutral-100">
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="mt-6 text-center text-neutral-600">{footer}</div>
            )}
          </div>
        </div>

        {/* Footer copyright */}
        <div className="py-6 text-center text-sm text-neutral-500">
          <p>© 2025 EduQuest. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </div>
  );
}

/**
 * AuthDivider component
 * Divider with text for auth forms
 */
export interface AuthDividerProps {
  text: string;
}

export function AuthDivider({ text }: AuthDividerProps) {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-neutral-200" />
      </div>
      <div className="relative flex justify-center">
        <span className="px-4 bg-white text-sm text-neutral-500">{text}</span>
      </div>
    </div>
  );
}

/**
 * AuthSocialButton component
 * Social login button
 */
export interface AuthSocialButtonProps {
  provider: 'google' | 'facebook' | 'apple';
  onClick?: () => void;
  disabled?: boolean;
  label?: string;
}

export function AuthSocialButton({
  provider,
  onClick,
  disabled,
  label,
}: AuthSocialButtonProps) {
  const providerConfig = {
    google: {
      defaultLabel: 'تسجيل الدخول عبر Google',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      ),
      className:
        'text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50',
    },
    facebook: {
      defaultLabel: 'تسجيل الدخول عبر Facebook',
      icon: (
        <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      className: 'text-white bg-[#1877F2] hover:bg-[#166FE5] border-transparent',
    },
    apple: {
      defaultLabel: 'تسجيل الدخول عبر Apple',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
      ),
      className: 'text-white bg-neutral-900 hover:bg-neutral-800 border-transparent',
    },
  };

  const config = providerConfig[provider];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium transition-all',
        config.className,
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {config.icon}
      <span>{label || config.defaultLabel}</span>
    </button>
  );
}

export default AuthLayout;
