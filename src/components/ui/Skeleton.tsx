/**
 * @file Skeleton component
 * @description Shimmer loading placeholder for cards, lists, avatars
 * @module Skeleton
 */

import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';

/**
 * Skeleton variant types
 */
export type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded';

/**
 * Skeleton component props
 */
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Shape variant */
  variant?: SkeletonVariant;
  /** Width (can be string with unit or number for pixels) */
  width?: string | number;
  /** Height (can be string with unit or number for pixels) */
  height?: string | number;
  /** Number of lines for text variant */
  lines?: number;
  /** Gap between lines */
  lineGap?: string;
}

/**
 * Variant styles mapping
 */
const variantStyles: Record<SkeletonVariant, string> = {
  text: 'rounded',
  circular: 'rounded-full',
  rectangular: 'rounded-none',
  rounded: 'rounded-lg',
};

/**
 * Skeleton component
 *
 * Displays a shimmer loading placeholder.
 * Supports text (with multiple lines), circular (avatar), rectangular, and rounded variants.
 *
 * @example
 * ```tsx
 * // Single line
 * <Skeleton variant="text" width="200px" height="20px" />
 *
 * // Multi-line text
 * <Skeleton lines={3} lineGap="8px" />
 *
 * // Avatar placeholder
 * <Skeleton variant="circular" width="48px" height="48px" />
 *
 * // Card placeholder
 * <Skeleton variant="rounded" width="100%" height="200px" />
 * ```
 */
const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      className,
      variant = 'text',
      width,
      height = '1em',
      lines = 1,
      lineGap = '0.5rem',
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'bg-neutral-200 relative overflow-hidden',
      variantStyles[variant],
      'before:absolute before:inset-0 before:-translate-x-full',
      'before:bg-gradient-to-r before:from-transparent before:via-neutral-100 before:to-transparent',
      'animate-shimmer before:animate-shimmer',
      className
    );

    const style: React.CSSProperties = {
      width: width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : undefined,
      height: typeof height === 'number' ? `${height}px` : height,
    };

    // Render multiple lines for text variant
    if (variant === 'text' && lines > 1) {
      return (
        <div className="space-y-2" style={{ '--gap': lineGap } as React.CSSProperties} {...props}>
          {Array.from({ length: lines }).map((_, index) => (
            <div
              key={index}
              ref={index === 0 ? ref : null}
              className={baseStyles}
              style={{
                ...style,
                width: index === lines - 1 ? '60%' : undefined,
              }}
            />
          ))}
        </div>
      );
    }

    return <div ref={ref} className={baseStyles} style={style} {...props} />;
  }
);

Skeleton.displayName = 'Skeleton';

/**
 * CardSkeleton component
 * Pre-built skeleton for card layouts
 */
export interface CardSkeletonProps {
  className?: string;
  showImage?: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
  showFooter?: boolean;
}

/**
 * CardSkeleton component for card loading states
 */
export function CardSkeleton({
  className,
  showImage = true,
  showTitle = true,
  showDescription = true,
  showFooter = false,
}: CardSkeletonProps) {
  return (
    <div className={cn('bg-white rounded-lg p-4 shadow-card', className)}>
      {showImage && (
        <Skeleton
          variant="rounded"
          width="100%"
          height="160px"
          className="mb-4"
        />
      )}
      {showTitle && (
        <Skeleton variant="text" width="70%" height="24px" className="mb-2" />
      )}
      {showDescription && (
        <Skeleton lines={2} lineGap="8px" className="mb-4" />
      )}
      {showFooter && (
        <div className="flex items-center gap-2 pt-4 border-t border-neutral-100">
          <Skeleton variant="circular" width="32px" height="32px" />
          <Skeleton variant="text" width="100px" height="16px" />
        </div>
      )}
    </div>
  );
}

/**
 * ListSkeleton component
 * Pre-built skeleton for list items
 */
export interface ListSkeletonProps {
  count?: number;
  className?: string;
}

/**
 * ListSkeleton component for list loading states
 */
export function ListSkeleton({ count = 5, className }: ListSkeletonProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton variant="circular" width="40px" height="40px" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" height="16px" />
            <Skeleton variant="text" width="40%" height="14px" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
