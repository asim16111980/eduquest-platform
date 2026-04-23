/**
 * @file PasswordInput component
 * @description Password input with visibility toggle and strength indicator
 * @module PasswordInput
 */

import React, { useState, InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';
import { validatePassword } from '@lib/validations';

/**
 * PasswordInput component props
 */
export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Show password strength indicator */
  showStrength?: boolean;
  /** Helper text */
  helperText?: string;
  /** RTL direction (default for Arabic) */
  rtl?: boolean;
}

/**
 * Password strength level
 */
type PasswordStrength = 'weak' | 'medium' | 'strong';

/**
 * PasswordInput component
 *
 * Features:
 * - Visibility toggle
 * - Password strength indicator
 * - Validation feedback
 * - RTL support
 *
 * @example
 * ```tsx
 * <PasswordInput
 *   label="كلمة المرور"
 *   value={password}
 *   onChange={handleChange}
 *   showStrength
 *   error={errors.password}
 * />
 * ```
 */
const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      label,
      error,
      showStrength = false,
      helperText,
      rtl = true,
      value,
      onChange,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [strength, setStrength] = useState<PasswordStrength | null>(null);

    const inputId = id || `password-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = `${inputId}-error`;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newPassword = e.target.value;
      const result = validatePassword(newPassword);

      if (newPassword.length === 0) {
        setStrength(null);
      } else if (result.errors.length <= 1) {
        setStrength('strong');
      } else if (result.errors.length <= 3) {
        setStrength('medium');
      } else {
        setStrength('weak');
      }

      onChange?.(e);
    };

    const strengthConfig = {
      weak: {
        label: 'ضعيفة',
        color: 'bg-danger-500',
        width: 'w-1/3',
      },
      medium: {
        label: 'متوسطة',
        color: 'bg-warning-500',
        width: 'w-2/3',
      },
      strong: {
        label: 'قوية',
        color: 'bg-success-500',
        width: 'w-full',
      },
    };

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium text-neutral-700 mb-1.5',
              error && 'text-danger-600'
            )}
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? `${inputId}-helper` : undefined}
            className={cn(
              'input-base pr-10',
              error && 'border-danger-500 focus:ring-danger-500',
              rtl && 'text-right dir-rtl',
              disabled && 'bg-neutral-100 cursor-not-allowed',
              className
            )}
            autoComplete="new-password"
            {...props}
          />

          {/* Password toggle button */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          >
            {showPassword ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Strength indicator */}
        {showStrength && strength && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-neutral-500">قوة كلمة المرور:</span>
              <span className={cn(
                'font-medium',
                strength === 'weak' && 'text-danger-600',
                strength === 'medium' && 'text-warning-600',
                strength === 'strong' && 'text-success-600'
              )}>
                {strengthConfig[strength].label}
              </span>
            </div>
            <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all duration-300',
                  strengthConfig[strength].color,
                  strengthConfig[strength].width
                )}
              />
            </div>
          </div>
        )}

        {/* Helper text or error */}
        {error ? (
          <p id={errorId} className="mt-1.5 text-sm text-danger-600 flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-neutral-500">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
