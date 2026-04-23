/**
 * @file PasswordRequirements component
 * @description Live password requirements checklist with visual indicators
 * @module PasswordRequirements
 */

import { cn } from '@lib/utils';
import { validatePasswordDetails } from '@lib/validationSchemas';

export interface PasswordRequirementsProps {
  password: string;
  isVisible: boolean;
}

interface RequirementItemProps {
  label: string;
  met: boolean;
}

function RequirementItem({ label, met }: RequirementItemProps) {
  return (
    <li
      className={cn(
        'flex items-center gap-2 text-sm transition-all duration-200',
        met ? 'text-success-600' : 'text-neutral-500'
      )}
      aria-live="polite"
    >
      <span
        className={cn(
          'flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold transition-all duration-200',
          met ? 'bg-success-100 text-success-600' : 'bg-neutral-100 text-neutral-400'
        )}
        aria-hidden="true"
      >
        {met ? (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
      </span>
      <span>{label}</span>
    </li>
  );
}

/**
 * PasswordRequirements component
 *
 * Shows a live checklist of password requirements while the user is typing.
 * Requirements update in real-time with checkmarks (✓) or crosses (✗).
 *
 * @example
 * ```tsx
 * <PasswordRequirements password={watch('password')} isVisible={isPasswordFocused} />
 * ```
 */
export function PasswordRequirements({ password, isVisible }: PasswordRequirementsProps) {
  const validation = validatePasswordDetails(password);

  if (!isVisible) return null;

  return (
    <div
      className="mt-3 p-4 bg-neutral-50 rounded-lg border border-neutral-200 animate-slide-down"
      role="region"
      aria-label="متطلبات كلمة المرور"
    >
      <p className="text-sm font-medium text-neutral-700 mb-3">متطلبات كلمة المرور:</p>
      <ul className="space-y-2" aria-live="polite">
        <RequirementItem
          label="8 أحرف على الأقل"
          met={validation.checks.minLength}
        />
        <RequirementItem
          label="حرف كبير واحد على الأقل (A-Z)"
          met={validation.checks.hasUppercase}
        />
        <RequirementItem
          label="حرف صغير واحد على الأقل (a-z)"
          met={validation.checks.hasLowercase}
        />
        <RequirementItem
          label="رقم واحد على الأقل (0-9)"
          met={validation.checks.hasNumber}
        />
        <RequirementItem
          label="رمز خاص واحد على الأقل (!@#$%^&*)"
          met={validation.checks.hasSpecial}
        />
      </ul>

      {/* Strength indicator */}
      {password.length > 0 && (
        <div className="mt-4 pt-3 border-t border-neutral-200">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-neutral-500">قوة كلمة المرور:</span>
            <span
              className={cn(
                'font-medium',
                validation.strength === 'weak' && 'text-danger-600',
                validation.strength === 'fair' && 'text-warning-600',
                validation.strength === 'strong' && 'text-success-600',
                validation.strength === 'veryStrong' && 'text-success-700'
              )}
            >
              {validation.strength === 'weak' && 'ضعيفة'}
              {validation.strength === 'fair' && 'متوسطة'}
              {validation.strength === 'strong' && 'قوية'}
              {validation.strength === 'veryStrong' && 'قوية جداً'}
            </span>
          </div>
          <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-300',
                validation.strength === 'weak' && 'w-1/4 bg-danger-500',
                validation.strength === 'fair' && 'w-2/4 bg-warning-500',
                validation.strength === 'strong' && 'w-3/4 bg-success-500',
                validation.strength === 'veryStrong' && 'w-full bg-success-600'
              )}
              aria-hidden="true"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default PasswordRequirements;
