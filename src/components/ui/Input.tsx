/**
 * @file Input component
 * @description Reusable input field with label, error, and RTL support
 * @module Input
 */

import React, { InputHTMLAttributes, forwardRef, useState } from 'react';
import { cn } from '@lib/utils';

/**
 * Input component props
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Success state */
  success?: boolean;
  /** Show character counter */
  showCounter?: boolean;
  /** Maximum characters */
  maxLength?: number;
  /** Prefix icon */
  prefixIcon?: React.ReactNode;
  /** Suffix icon */
  suffixIcon?: React.ReactNode;
  /** Password toggle (for password inputs) */
  showPasswordToggle?: boolean;
  /** RTL text direction (default for Arabic) */
  rtl?: boolean;
  /** Helper text */
  helperText?: string;
}

/**
 * Input component
 *
 * Features: label, placeholder, error message, success state,
 * password toggle, character counter, RTL direction, prefix/suffix icons
 *
 * @example
 * ```tsx
 * <Input
 *   label="البريد الإلكتروني"
 *   type="email"
 *   error="البريد غير صحيح"
 *   prefixIcon={<EmailIcon />}
 * />
 *
 * <Input
 *   label="كلمة المرور"
 *   type="password"
 *   showPasswordToggle
 *   rtl
 * />
 * ```
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      success = false,
      showCounter = false,
      maxLength,
      prefixIcon,
      suffixIcon,
      showPasswordToggle = false,
      rtl = true,
      helperText,
      id,
      type = 'text',
      disabled,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [charCount, setCharCount] = useState(0);

    const inputType = showPasswordToggle && type === 'password'
      ? (showPassword ? 'text' : 'password')
      : type;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setCharCount(e.target.value.length);
      props.onChange?.(e);
    };

    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const baseInputStyles = cn(
      'input-base',
      'flex items-center',
      disabled && 'bg-neutral-100 cursor-not-allowed',
      error && 'border-danger-500 focus:ring-danger-500',
      success && !error && 'border-success-500 focus:ring-success-500',
      rtl && 'text-right dir-rtl',
      prefixIcon && 'pr-10',
      suffixIcon && 'pl-10',
      className
    );

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-sm font-medium text-neutral-700 mb-1.5',
              error && 'text-danger-600',
              success && !error && 'text-success-600'
            )}
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Prefix icon */}
          {prefixIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
              {prefixIcon}
            </div>
          )}

          {/* Input field */}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            maxLength={maxLength}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={baseInputStyles}
            onChange={handleInputChange}
            autoComplete={
              type === 'password' ? 'new-password' :
              type === 'email' ? 'email' :
              undefined
            }
            {...props}
          />

          {/* Password toggle */}
          {showPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
              tabIndex={-1}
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
          )}

          {/* Suffix icon (non-toggle) */}
          {suffixIcon && !showPasswordToggle && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
              {suffixIcon}
            </div>
          )}
        </div>

        {/* Helper text or error message */}
        {error ? (
          <p id={errorId} className="mt-1.5 text-sm text-danger-600 flex items-center gap-1.5 animate-slide-down">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="mt-1.5 text-sm text-neutral-500">
            {helperText}
          </p>
        ) : null}

        {/* Character counter */}
        {showCounter && maxLength && (
          <p className={cn(
            'mt-1 text-xs text-left ltr',
            charCount > maxLength * 0.9 ? 'text-danger-600' : 'text-neutral-400'
          )}>
            {charCount} / {maxLength}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
