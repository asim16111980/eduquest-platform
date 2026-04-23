/**
 * @file Toast hook
 * @description Custom hook for managing toast notifications
 * @module useToast
 */

import { useCallback } from 'react';
import { useUIStore, type ToastType } from '@store/uiStore';

/**
 * Toast hook return type
 */
interface UseToastReturn {
  // State
  toasts: Array<{
    id: string;
    type: ToastType;
    title: string;
    message?: string;
    duration?: number;
  }>;

  // Actions
  addToast: (toast: {
    type: ToastType;
    title: string;
    message?: string;
    duration?: number;
  }) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Convenience methods
  success: (title: string, message?: string, duration?: number) => void;
  error: (title: string, message?: string, duration?: number) => void;
  warning: (title: string, message?: string, duration?: number) => void;
  info: (title: string, message?: string, duration?: number) => void;
}

/**
 * Custom hook for toast notifications
 * Provides methods to show, dismiss, and clear toasts
 *
 * @example
 * ```tsx
 * const { success, error } = useToast();
 *
 * // Show success toast
 * success('تم الحفظ', 'تم حفظ التغييرات بنجاح');
 *
 * // Show error toast
 * error('خطأ', 'فشل الحفظ، يرجى المحاولة مرة أخرى');
 * ```
 */
export function useToast(): UseToastReturn {
  const { toasts, addToast, removeToast, clearToasts } = useUIStore();

  /**
   * Add a toast notification
   */
  const showToast = useCallback(
    (toast: {
      type: ToastType;
      title: string;
      message?: string;
      duration?: number;
    }) => {
      addToast(toast);
    },
    [addToast]
  );

  /**
   * Show success toast
   */
  const success = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast({
        type: 'success',
        title,
        message,
        duration,
      });
    },
    [addToast]
  );

  /**
   * Show error toast
   */
  const error = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast({
        type: 'error',
        title,
        message,
        duration,
      });
    },
    [addToast]
  );

  /**
   * Show warning toast
   */
  const warning = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast({
        type: 'warning',
        title,
        message,
        duration,
      });
    },
    [addToast]
  );

  /**
   * Show info toast
   */
  const info = useCallback(
    (title: string, message?: string, duration?: number) => {
      addToast({
        type: 'info',
        title,
        message,
        duration,
      });
    },
    [addToast]
  );

  return {
    toasts,
    addToast: showToast,
    removeToast,
    clearToasts,
    success,
    error,
    warning,
    info,
  };
}

/**
 * Hook for showing loading toast
 * Returns methods to start and stop loading
 */
export function useLoadingToast() {
  const { addToast, removeToast } = useUIStore();

  const showLoading = useCallback(
    (title: string, message?: string) => {
      const id = `loading_${Date.now()}`;
      addToast({
        type: 'info',
        title,
        message,
        duration: 0, // Don't auto-dismiss
      });
      return id;
    },
    [addToast]
  );

  const hideLoading = useCallback(
    (id: string) => {
      removeToast(id);
    },
    [removeToast]
  );

  return { showLoading, hideLoading };
}

export default useToast;
