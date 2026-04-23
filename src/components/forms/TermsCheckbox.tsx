/**
 * @file TermsCheckbox component
 * @description Styled checkbox for terms acceptance with links to terms and privacy
 * @module TermsCheckbox
 */

import { Link } from 'react-router-dom';
import { cn } from '@lib/utils';
import { ROUTES } from '@lib/constants';

export interface TermsCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  disabled?: boolean;
}

/**
 * TermsCheckbox component
 *
 * Styled checkbox for accepting terms of service and privacy policy.
 * Includes links to the respective pages.
 *
 * @example
 * ```tsx
 * <TermsCheckbox
 *   checked={accepted}
 *   onChange={setAccepted}
 *   error={errors.termsAccepted}
 * />
 * ```
 */
export function TermsCheckbox({ checked, onChange, error, disabled }: TermsCheckboxProps) {
  return (
    <div className={cn('space-y-2', disabled && 'opacity-50')}>
      <div className="flex items-start gap-3">
        <div className="flex items-center h-5">
          <input
            id="termsAccepted"
            name="termsAccepted"
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            className={cn(
              'w-5 h-5 rounded border-2 transition-colors cursor-pointer',
              'focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
              error
                ? 'border-danger-500 text-primary-600'
                : 'border-neutral-300 text-primary-600 hover:border-primary-400'
            )}
            aria-describedby={error ? 'terms-error' : undefined}
            aria-invalid={!!error}
          />
        </div>
        <div className="flex-1">
          <label
            htmlFor="termsAccepted"
            className={cn(
              'text-sm leading-5 cursor-pointer select-none',
              error ? 'text-danger-600' : 'text-neutral-700'
            )}
          >
            اوافق على{' '}
            <Link
              to={ROUTES.terms || '/terms'}
              className="text-primary-600 hover:text-primary-700 hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              شروط الاستخدام
            </Link>{' '}
            و{' '}
            <Link
              to={ROUTES.privacy || '/privacy'}
              className="text-primary-600 hover:text-primary-700 hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
            >
              سياسة الخصوصية
            </Link>
          </label>
        </div>
      </div>

      {error && (
        <p
          id="terms-error"
          className="flex items-center gap-1.5 text-sm text-danger-600 animate-slide-down"
          role="alert"
          aria-live="polite"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export default TermsCheckbox;
