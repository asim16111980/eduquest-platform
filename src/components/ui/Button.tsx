/**
 * @file Button component
 * @description Reusable button with variants, sizes, and loading state
 * @module Button
 */

import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';
import Spinner from './Spinner';

/**
 * Button variant types
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';

/**
 * Button size types
 */
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Button component props
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant */
  variant?: ButtonVariant;
  /** Size variant */
  size?: ButtonSize;
  /** Loading state */
  loading?: boolean;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon */
  rightIcon?: React.ReactNode;
  /** Full width */
  fullWidth?: boolean;
  /** Children content */
  children?: React.ReactNode;
}

/**
 * Variant styles mapping
 */
const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-sm hover:shadow',
  secondary:
    'bg-secondary-500 text-white hover:bg-secondary-600 focus:ring-secondary-500 shadow-sm',
  ghost:
    'bg-transparent text-primary-600 hover:bg-primary-50 focus:ring-primary-500',
  danger:
    'bg-danger-500 text-white hover:bg-danger-600 focus:ring-danger-500 shadow-sm',
  outline:
    'border-2 border-primary-600 text-primary-600 hover:bg-primary-50 focus:ring-primary-500',
};

/**
 * Size styles mapping
 */
const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2.5 text-base gap-2',
  lg: 'px-6 py-3 text-lg gap-2.5',
};

/**
 * Button component
 *
 * Supports variants (primary, secondary, ghost, danger, outline),
 * sizes (sm, md, lg), loading state with spinner, and icon support.
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="lg" onClick={handleSubmit}>
 *   Submit
 * </Button>
 *
 * <Button loading>Processing...</Button>
 *
 * <Button leftIcon={<Icon />}>With Icon</Button>
 * ```
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'btn-base',
      variantStyles[variant],
      sizeStyles[size],
      fullWidth && 'w-full',
      disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
      className
    );

    return (
      <button
        ref={ref}
        type={type}
        className={baseStyles}
        disabled={disabled || loading}
        {...props}
      >
        {/* Loading spinner */}
        {loading && (
          <Spinner size={size === 'sm' ? 'sm' : 'md'} className="ml-2" />
        )}

        {/* Left icon */}
        {!loading && leftIcon && (
          <span className="flex items-center justify-center">{leftIcon}</span>
        )}

        {/* Children */}
        {children && <span>{children}</span>}

        {/* Right icon */}
        {!loading && rightIcon && (
          <span className="flex items-center justify-center">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
