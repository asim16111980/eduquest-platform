/**
 * @file Avatar component
 * @description User avatar with fallback initials and image loading
 * @module Avatar
 */

import React, { ImgHTMLAttributes, useState, forwardRef } from 'react';
import { cn } from '@lib/utils';

/**
 * Avatar size types
 */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/**
 * Avatar shape types
 */
export type AvatarShape = 'circle' | 'square' | 'rounded';

/**
 * Avatar component props
 */
export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  /** User's full name for initials fallback */
  name?: string;
  /** User's Arabic name for initials fallback (Arabic) */
  arabicName?: string;
  /** Avatar image URL */
  src?: string;
  /** Size variant */
  size?: AvatarSize;
  /** Shape */
  shape?: AvatarShape;
  /** Fallback icon when no name */
  fallbackIcon?: React.ReactNode;
  /** Status indicator */
  status?: 'online' | 'offline' | 'away' | 'busy';
  /** Show status indicator */
  showStatus?: boolean;
}

/**
 * Size styles mapping
 */
const sizeStyles: Record<Required<AvatarSize>, string> = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl',
};

/**
 * Shape styles mapping
 */
const shapeStyles: Record<Required<AvatarShape>, string> = {
  circle: 'rounded-full',
  square: 'rounded-none',
  rounded: 'rounded-lg',
};

/**
 * Status color mapping
 */
const statusColors: Record<string, string> = {
  online: 'bg-success-500',
  offline: 'bg-neutral-400',
  away: 'bg-warning-500',
  busy: 'bg-danger-500',
};

/**
 * Get initials from name
 */
function getInitials(name?: string, arabicName?: string): string {
  if (arabicName) {
    const parts = arabicName.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return arabicName.slice(0, 2);
  }

  if (name) {
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return name.slice(0, 2);
  }

  return '';
}

/**
 * Avatar component
 *
 * Displays user avatar with image, fallback initials, or icon.
 * Supports online status indicator.
 *
 * @example
 * ```tsx
 * <Avatar name="John Doe" src="/avatar.jpg" />
 * <Avatar arabicName="أحمد محمد" size="lg" />
 * <Avatar status="online" showStatus />
 * ```
 */
const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      name,
      arabicName,
      src,
      size = 'md',
      shape = 'circle',
      fallbackIcon,
      status,
      showStatus = false,
      alt,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false);
    const hasImage = src && !imageError;
    const initials = getInitials(name, arabicName);

    const baseStyles = cn(
      'relative inline-flex items-center justify-center font-medium bg-primary-100 text-primary-700 overflow-hidden',
      sizeStyles[size],
      shapeStyles[shape],
      className
    );

    const statusSize = size === 'xs' || size === 'sm' ? 'w-2 h-2' : 'w-3 h-3';

    return (
      <div ref={ref} className={cn('relative inline-block', className)}>
        <div className={baseStyles}>
          {hasImage ? (
            <img
              src={src}
              alt={alt || name || arabicName || 'Avatar'}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
              {...props}
            />
          ) : initials ? (
            <span className="font-display font-bold" dir="rtl">
              {initials.toUpperCase()}
            </span>
          ) : (
            fallbackIcon || (
              <svg
                className="w-1/2 h-1/2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clipRule="evenodd"
                />
              </svg>
            )
          )}
        </div>

        {/* Status indicator */}
        {showStatus && status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 border-2 border-white',
              statusColors[status],
              sizeStyles[size],
              statusSize,
              shapeStyles[shape]
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

/**
 * AvatarGroup component
 * Displays multiple avatars with overlap
 */
export interface AvatarGroupProps {
  avatars: Array<{
    name?: string;
    arabicName?: string;
    src?: string;
  }>;
  max?: number;
  size?: AvatarSize;
  className?: string;
}

/**
 * AvatarGroup component for showing multiple users
 */
export function AvatarGroup({
  avatars,
  max = 4,
  size = 'md',
  className,
}: AvatarGroupProps) {
  const displayed = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className={cn('flex -space-x-2 space-x-reverse', className)}>
      {displayed.map((avatar, index) => (
        <Avatar
          key={index}
          name={avatar.name}
          arabicName={avatar.arabicName}
          src={avatar.src}
          size={size}
          className="border-2 border-white"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'flex items-center justify-center bg-neutral-200 text-neutral-600 font-medium',
            sizeStyles[size],
            shapeStyles['circle'],
            'border-2 border-white'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

export default Avatar;
