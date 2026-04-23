/**
 * @file FormError component
 * @description Accessible error message display for forms
 * @module FormError
 */

import React from 'react';
import { cn } from '@lib/utils';

/**
 * FormError component props
 */
export interface FormErrorProps {
  /** Error message to display */
  message?: string | null;
  /** Additional CSS classes */
  className?: string;
  /** Icon to display (default: alert icon) */
  icon?: React.ReactNode;
  /** Whether to show animation */
  animated?: boolean;
  /** ARIA live region politeness */
  live?: 'polite' | 'assertive' | 'off';
}

/**
 * FormError component
 *
 * Displays animated error messages with proper accessibility (aria-live).
 * Shows an alert icon and error message with slide-down animation.
 *
 * @example
 * ```tsx
 * <FormError message="البريد الإلكتروني مطلوب" />
 *
 * <FormError
 *   message={errors.email}
 *   animated={false}
 *   live="assertive"
 * />
 * ```
 */
function FormError({
  message,
  className,
  icon,
  animated = true,
  live = 'polite',
}: FormErrorProps) {
  if (!message) {
    return null;
  }

  const defaultIcon = (
    <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
        clipRule="evenodd"
      />
    </svg>
  );

  return (
    <div
      role="alert"
      aria-live={live}
      aria-atomic="true"
      className={cn(
        'flex items-center gap-2 text-danger-600 bg-danger-50 px-3 py-2 rounded-md',
        animated && 'animate-slide-down',
        className
      )}
    >
      {icon || defaultIcon}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}

/**
 * FormErrorList component
 * Displays a list of errors
 */
export interface FormErrorListProps {
  /** Array of error messages */
  errors?: (string | null | undefined)[];
  /** Title for the error list */
  title?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * FormErrorList component
 *
 * Displays multiple errors in a list format
 *
 * @example
 * ```tsx
 * <FormErrorList
 *   errors={[errors.email, errors.password]}
 *   title="يرجى تصحيح الأخطاء التالية"
 * />
 * ```
 */
export function FormErrorList({ errors, title, className }: FormErrorListProps) {
  const validErrors = errors?.filter((e): e is string => !!e);

  if (!validErrors || validErrors.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'bg-danger-50 border border-danger-200 rounded-lg p-4',
        className
      )}
    >
      {title && (
        <h3 className="text-sm font-semibold text-danger-800 mb-2">
          {title}
        </h3>
      )}
      <ul className="space-y-1">
        {validErrors.map((error, index) => (
          <li
            key={index}
            className="flex items-start gap-2 text-sm text-danger-700"
          >
            <svg
              className="w-4 h-4 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FormError;
