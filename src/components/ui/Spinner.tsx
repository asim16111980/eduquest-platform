/**
 * @file Spinner component
 * @description Loading spinner with size variants
 * @module Spinner
 */

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';

/**
 * Spinner size types
 */
export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Spinner color types
 */
export type SpinnerColor = 'primary' | 'secondary' | 'white' | 'inherit';

/**
 * Spinner component props
 */
export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Size variant */
  size?: SpinnerSize;
  /** Color */
  color?: SpinnerColor;
  /** Additional text/label */
  label?: string;
  /** Label position */
  labelPosition?: 'right' | 'bottom';
}

/**
 * Size styles mapping
 */
const sizeStyles: Record<Required<SpinnerSize>, string> = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

/**
 * Color styles mapping
 */
const colorStyles: Record<Required<SpinnerColor>, string> = {
  primary: 'text-primary-600',
  secondary: 'text-secondary-500',
  white: 'text-white',
  inherit: 'text-current',
};

/**
 * Spinner component
 *
 * Loading spinner with size variants and optional label.
 *
 * @example
 * ```tsx
 * <Spinner size="md" color="primary" />
 * <Spinner label="جاري التحميل..." labelPosition="bottom" />
 * ```
 */
const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  (
    {
      className,
      size = 'md',
      color = 'primary',
      label,
      labelPosition = 'right',
      ...props
    },
    ref
  ) => {
    const spinner = (
      <div
        ref={ref}
        className={cn(
          'animate-spin rounded-full border-2 border-current border-t-transparent',
          sizeStyles[size],
          colorStyles[color],
          className
        )}
        role="status"
        aria-label={label || 'جاري التحميل'}
        {...props}
      >
        <span className="sr-only">جاري التحميل...</span>
      </div>
    );

    if (label) {
      return (
        <div
          className={cn(
            'flex items-center gap-2',
            labelPosition === 'bottom' && 'flex-col'
          )}
        >
          {spinner}
          <span className="text-sm text-neutral-600 font-medium">{label}</span>
        </div>
      );
    }

    return spinner;
  }
);

Spinner.displayName = 'Spinner';

/**
 * FullPageSpinner component
 * Centered spinner for full-page loading
 */
export interface FullPageSpinnerProps {
  message?: string;
  className?: string;
}

/**
 * FullPageSpinner component for page-level loading states
 */
export function FullPageSpinner({ message, className }: FullPageSpinnerProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center min-h-[60vh] gap-4',
        className
      )}
    >
      <Spinner size="xl" color="primary" />
      {message && (
        <p className="text-neutral-600 font-medium animate-pulse">{message}</p>
      )}
    </div>
  );
}

/**
 * InlineSpinner component
 * Small spinner for inline loading states
 */
export function InlineSpinner({ className }: { className?: string }) {
  return <Spinner size="sm" color="inherit" className={className} />;
}

export default Spinner;
