/**
 * @file Toast component
 * @description Toast notification with variants and auto-dismiss
 * @module Toast
 */

import React, { useEffect, useCallback } from 'react';
import { cn } from '@lib/utils';
import { useUIStore, type Toast as ToastType } from '@store/uiStore';

/**
 * Toast container props
 */
export interface ToastContainerProps {
  /** Position of toasts */
  position?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';
  /** Maximum visible toasts */
  maxVisible?: number;
}

/**
 * Position styles mapping
 */
const positionStyles: Record<Required<ToastContainerProps>['position'], string> = {
  'top-right': 'top-4 left-auto right-4',
  'top-left': 'top-4 right-auto left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-4 left-auto right-4',
  'bottom-left': 'bottom-4 right-auto left-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
};

/**
 * Toast Container component
 * Renders all active toasts in a fixed position
 *
 * @example
 * ```tsx
 * // In App.tsx or layout
 * <ToastContainer position="top-right" />
 * ```
 */
export function ToastContainer({
  position = 'top-right',
  maxVisible = 5,
}: ToastContainerProps) {
  const { toasts, removeToast } = useUIStore();
  const visibleToasts = toasts.slice(0, maxVisible);

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col gap-2 pointer-events-none',
        positionStyles[position]
      )}
    >
      {visibleToasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

/**
 * Individual Toast component props
 */
interface ToastProps {
  toast: ToastType;
  onClose: () => void;
}

/**
 * Icon by toast type
 */
function getToastIcon(type: ToastType['type']) {
  switch (type) {
    case 'success':
      return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'error':
      return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'warning':
      return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 011 1v3a1 1 0 01-2 0V6a1 1 0 011-1z"
            clipRule="evenodd"
          />
        </svg>
      );
    case 'info':
      return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      );
  }
}

/**
 * Background color by toast type
 */
function getToastBg(type: ToastType['type']) {
  switch (type) {
    case 'success':
      return 'bg-success-50 border-success-200';
    case 'error':
      return 'bg-danger-50 border-danger-200';
    case 'warning':
      return 'bg-warning-50 border-warning-200';
    case 'info':
      return 'bg-primary-50 border-primary-200';
  }
}

/**
 * Text color by toast type
 */
function getToastTextColor(type: ToastType['type']) {
  switch (type) {
    case 'success':
      return 'text-success-800';
    case 'error':
      return 'text-danger-800';
    case 'warning':
      return 'text-warning-800';
    case 'info':
      return 'text-primary-800';
  }
}

/**
 * Individual Toast component
 * Renders a single toast notification with animation and close button
 */
function Toast({ toast, onClose }: ToastProps) {
  const { type, title, message, duration = 5000 } = toast;

  /**
   * Auto-dismiss toast after duration
   */
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [duration, onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        onClose();
      }
    },
    [onClose]
  );

  return (
    <div
      role="alert"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        'pointer-events-auto',
        'flex items-start gap-3 p-4 rounded-lg border shadow-lg',
        'min-w-[300px] max-w-md',
        getToastBg(type),
        'animate-slide-in-right'
      )}
    >
      {/* Icon */}
      <div className={cn('flex-shrink-0', getToastTextColor(type))}>
        {getToastIcon(type)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className={cn('font-semibold text-sm', getToastTextColor(type))}>
          {title}
        </h4>
        {message && (
          <p className={cn('mt-1 text-sm', getToastTextColor(type), 'opacity-80')}>
            {message}
          </p>
        )}
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className={cn(
          'flex-shrink-0 p-1 rounded-md transition-colors',
          getToastTextColor(type),
          'hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-offset-1'
        )}
        aria-label="إغلاق"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export default ToastContainer;
