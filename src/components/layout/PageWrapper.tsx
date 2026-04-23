/**
 * @file PageWrapper component
 * @description Page container with consistent padding and layout
 * @module PageWrapper
 */

import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';

/**
 * PageWrapper variant types
 */
export type PageVariant = 'default' | 'full' | 'narrow';

/**
 * PageWrapper component props
 */
export interface PageWrapperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Layout variant */
  variant?: PageVariant;
  /** Page title */
  title?: string;
  /** Page subtitle/description */
  subtitle?: string;
  /** Actions (buttons, etc.) */
  actions?: React.ReactNode;
  /** Show breadcrumb */
  showBreadcrumb?: boolean;
  /** Breadcrumb items */
  breadcrumb?: Array<{ label: string; href?: string }>;
  /** Children content */
  children?: React.ReactNode;
}

/**
 * Width styles by variant
 */
const variantStyles: Record<PageVariant, string> = {
  default: 'max-w-7xl',
  full: 'max-w-full',
  narrow: 'max-w-4xl',
};

/**
 * PageWrapper component
 *
 * Provides consistent page layout with:
 * - Optional breadcrumb
 * - Title and subtitle
 * - Action buttons
 * - Content area
 *
 * @example
 * ```tsx
 * <PageWrapper
 *   title="لوحة التحكم"
 *   subtitle="مرحباً بك في حسابك"
 *   actions={<Button>إجراء</Button>}
 * >
 *   Page content...
 * </PageWrapper>
 *
 * <PageWrapper
 *   showBreadcrumb
 *   breadcrumb={[{ label: 'الرئيسية', href: '/' }]}
 * >
 *   Content
 * </PageWrapper>
 * ```
 */
const PageWrapper = forwardRef<HTMLDivElement, PageWrapperProps>(
  (
    {
      className,
      variant = 'default',
      title,
      subtitle,
      actions,
      showBreadcrumb = false,
      breadcrumb,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className="min-h-screen bg-neutral-50">
        {/* Page header */}
        {(title || showBreadcrumb || actions) && (
          <div className="bg-white border-b border-neutral-100">
            <div className={cn('container-custom py-6', variantStyles[variant])}>
              {/* Breadcrumb */}
              {showBreadcrumb && breadcrumb && breadcrumb.length > 0 && (
                <nav className="flex items-center gap-2 text-sm text-neutral-500 mb-4" aria-label="Breadcrumb">
                  {breadcrumb.map((item, index) => (
                    <React.Fragment key={item.label}>
                      {index > 0 && (
                        <svg
                          className="w-4 h-4 text-neutral-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                      {item.href ? (
                        <a
                          href={item.href}
                          className="hover:text-primary-600 transition-colors"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <span className="text-neutral-900 font-medium">
                          {item.label}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </nav>
              )}

              {/* Title and actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  {title && (
                    <h1 className="text-2xl font-display font-bold text-neutral-900">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="mt-1 text-neutral-600">{subtitle}</p>
                  )}
                </div>
                {actions && (
                  <div className="flex items-center gap-3">{actions}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Page content */}
        <div className={cn('container-custom py-6', variantStyles[variant])}>
          <div ref={ref} className={className} {...props}>
            {children}
          </div>
        </div>
      </div>
    );
  }
);

PageWrapper.displayName = 'PageWrapper';

/**
 * ContentContainer component
 * Simple container without header
 */
export interface ContentContainerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: PageVariant;
  children?: React.ReactNode;
}

/**
 * ContentContainer for simple page layouts
 */
export function ContentContainer({
  variant = 'default',
  className,
  children,
  ...props
}: ContentContainerProps) {
  return (
    <div className={cn('container-custom py-6', variantStyles[variant], className)} {...props}>
      {children}
    </div>
  );
}

export default PageWrapper;
