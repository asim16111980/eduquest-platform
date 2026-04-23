/**
 * @file Badge component
 * @description Badge for subjects, stages, difficulty levels, and points
 * @module Badge
 */

import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';
import type { Subject, Difficulty } from '../../types';
import { STAGES as stagesConst, SUBJECTS as subjectsConst, DIFFICULTIES as diffConst } from '../../lib/constants';

/**
 * Badge variant types
 */
export type BadgeVariant = 'solid' | 'outline' | 'soft';

/**
 * Badge size types
 */
export type BadgeSize = 'sm' | 'md' | 'lg';

/**
 * Badge color types
 */
export type BadgeColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'neutral'
  | 'blue'
  | 'green'
  | 'teal'
  | 'purple'
  | 'orange'
  | 'amber';

/**
 * Badge component props
 */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual variant */
  variant?: BadgeVariant;
  /** Size */
  size?: BadgeSize;
  /** Color */
  color?: BadgeColor;
  /** Subject (auto-sets color) */
  subject?: Subject;
  /** Difficulty (auto-sets color and label) */
  difficulty?: Difficulty;
  /** Stage (auto-sets color and label) */
  stage?: 'primary' | 'preparatory' | 'secondary';
  /** Points display */
  points?: number;
  /** Children content */
  children?: React.ReactNode;
}

/**
 * Color styles mapping for solid variant
 */
const solidStyles: Record<BadgeColor, string> = {
  primary: 'bg-primary-600 text-white',
  secondary: 'bg-secondary-500 text-white',
  success: 'bg-success-600 text-white',
  danger: 'bg-danger-600 text-white',
  warning: 'bg-warning-600 text-white',
  neutral: 'bg-neutral-500 text-white',
  blue: 'bg-blue-500 text-white',
  green: 'bg-green-500 text-white',
  teal: 'bg-teal-500 text-white',
  purple: 'bg-purple-500 text-white',
  orange: 'bg-orange-500 text-white',
  amber: 'bg-amber-500 text-white',
};

/**
 * Color styles mapping for outline variant
 */
const outlineStyles: Record<BadgeColor, string> = {
  primary: 'border-2 border-primary-600 text-primary-700 bg-primary-50',
  secondary: 'border-2 border-secondary-500 text-secondary-700 bg-secondary-50',
  success: 'border-2 border-success-600 text-success-700 bg-success-50',
  danger: 'border-2 border-danger-600 text-danger-700 bg-danger-50',
  warning: 'border-2 border-warning-600 text-warning-700 bg-warning-50',
  neutral: 'border-2 border-neutral-400 text-neutral-700 bg-neutral-100',
  blue: 'border-2 border-blue-500 text-blue-700 bg-blue-50',
  green: 'border-2 border-green-500 text-green-700 bg-green-50',
  teal: 'border-2 border-teal-500 text-teal-700 bg-teal-50',
  purple: 'border-2 border-purple-500 text-purple-700 bg-purple-50',
  orange: 'border-2 border-orange-500 text-orange-700 bg-orange-50',
  amber: 'border-2 border-amber-500 text-amber-700 bg-amber-50',
};

/**
 * Color styles mapping for soft variant
 */
const softStyles: Record<BadgeColor, string> = {
  primary: 'bg-primary-100 text-primary-800',
  secondary: 'bg-secondary-100 text-secondary-800',
  success: 'bg-success-100 text-success-800',
  danger: 'bg-danger-100 text-danger-800',
  warning: 'bg-warning-100 text-warning-800',
  neutral: 'bg-neutral-100 text-neutral-800',
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  teal: 'bg-teal-100 text-teal-800',
  purple: 'bg-purple-100 text-purple-800',
  orange: 'bg-orange-100 text-orange-800',
  amber: 'bg-amber-100 text-amber-800',
};

/**
 * Size styles mapping
 */
const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

/**
 * Get color from subject
 */
function getSubjectColor(subject: Subject): BadgeColor {
  const colorMap: Record<Subject, BadgeColor> = {
    math: 'blue',
    arabic: 'green',
    science: 'teal',
    english: 'purple',
    geography: 'orange',
    history: 'amber',
  };
  return colorMap[subject];
}

/**
 * Badge component
 *
 * Supports variants (solid, outline, soft), sizes, and automatic
 * styling for subjects, stages, and difficulty levels.
 *
 * @example
 * ```tsx
 * <Badge subject="math">الرياضيات</Badge>
 * <Badge difficulty="hard">صعب</Badge>
 * <Badge stage="primary">الابتدائية</Badge>
 * <Badge points={100}>+100</Badge>
 * ```
 */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'solid',
      size = 'md',
      color,
      subject,
      difficulty,
      stage,
      points,
      children,
      ...props
    },
    ref
  ) => {
    // Determine color from props priority
    let resolvedColor: BadgeColor = color || 'neutral';
    let content = children;

    if (subject) {
      resolvedColor = getSubjectColor(subject);
      content = content || subjectsConst[subject].label;
    }

    if (difficulty) {
      const diffData = diffConst[difficulty as keyof typeof diffConst];
      if (diffData) {
        resolvedColor = diffData.color as BadgeColor;
        content = content || diffData.label;
      }
    }

    if (stage) {
      const stageData = stagesConst[stage as keyof typeof stagesConst];
      if (stageData) {
        resolvedColor = stageData.color as BadgeColor;
        content = content || stageData.label;
      }
    }

    if (points !== undefined) {
      resolvedColor = 'success';
      content = `+${points}`;
    }

    // Select style based on variant
    const colorStyles =
      variant === 'solid'
        ? solidStyles[resolvedColor]
        : variant === 'outline'
        ? outlineStyles[resolvedColor]
        : softStyles[resolvedColor];

    const baseStyles = cn(
      'inline-flex items-center justify-center font-medium rounded-full whitespace-nowrap',
      colorStyles,
      sizeStyles[size],
      className
    );

    return (
      <span ref={ref} className={baseStyles} {...props}>
        {points !== undefined && (
          <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        )}
        {content}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;
