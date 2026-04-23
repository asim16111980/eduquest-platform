/**
 * @file Card component
 * @description Versatile card container with variants
 * @module Card
 */

import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';

/**
 * Card variant types
 */
export type CardVariant = 'default' | 'elevated' | 'bordered' | 'glass';

/**
 * Card padding size types
 */
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

/**
 * Card component props
 */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual variant */
  variant?: CardVariant;
  /** Padding size */
  padding?: CardPadding;
  /** Clickable (adds hover state) */
  clickable?: boolean;
  /** Children content */
  children?: React.ReactNode;
}

/**
 * Variant styles mapping
 */
const variantStyles: Record<CardVariant, string> = {
  default: 'bg-white shadow-card',
  elevated: 'bg-white shadow-float',
  bordered: 'bg-white border border-neutral-200',
  glass: 'bg-white/80 backdrop-blur-sm border border-white/20 shadow-card',
};

/**
 * Padding styles mapping
 */
const paddingStyles: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

/**
 * Card component
 *
 * Variants: default, elevated, bordered, glass
 * Padding sizes: none, sm, md, lg
 * Optional clickable state with hover effect
 *
 * @example
 * ```tsx
 * <Card variant="elevated" padding="lg">
 *   <h3>Card Title</h3>
 *   <p>Card content...</p>
 * </Card>
 *
 * <Card clickable onClick={handleClick}>
 *   Clickable Card
 * </Card>
 * ```
 */
const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      clickable = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'rounded-lg transition-all duration-200',
      variantStyles[variant],
      paddingStyles[padding],
      clickable && 'cursor-pointer hover:shadow-lg hover:-translate-y-0.5',
      className
    );

    return (
      <div ref={ref} className={baseStyles} {...props}>
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

/**
 * CardHeader component
 */
export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * CardHeader component for card titles and actions
 */
export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn('flex items-center justify-between mb-4', className)}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardTitle component
 */
export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

/**
 * CardTitle component for card titles
 */
export function CardTitle({
  className,
  as: Component = 'h3',
  children,
  ...props
}: CardTitleProps) {
  return (
    <Component
      className={cn('font-display font-bold text-neutral-900', className)}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * CardContent component
 */
export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * CardContent component for card body content
 */
export function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn('text-neutral-600', className)} {...props}>
      {children}
    </div>
  );
}

/**
 * CardFooter component
 */
export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * CardFooter component for card actions and footers
 */
export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 pt-4 mt-4 border-t border-neutral-100',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
