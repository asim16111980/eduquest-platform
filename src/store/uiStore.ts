/**
 * @file UI store
 * @description Zustand store for managing UI state (toasts, modals, loading)
 * @module uiStore
 */

import { create } from 'zustand';

/**
 * Toast variant types
 */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/**
 * Toast message interface
 */
export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

/**
 * Modal configuration
 */
export interface ModalConfig {
  isOpen: boolean;
  title: string;
  content: React.ReactNode;
  onClose?: () => void;
  showClose?: boolean;
  closeOnOverlay?: boolean;
}

/**
 * UI store state interface
 */
interface UIStore {
  // Toasts
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Modals
  modal: ModalConfig;
  openModal: (config: Omit<ModalConfig, 'isOpen'>) => void;
  closeModal: () => void;

  // Loading
  isLoading: boolean;
  loadingMessage?: string;
  setLoading: (loading: boolean, message?: string) => void;

  // Sidebar (mobile)
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Global loading overlay
  isGlobalLoading: boolean;
  setGlobalLoading: (loading: boolean) => void;
}

/**
 * Generate unique ID for toasts
 */
function generateId(): string {
  return `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * UI store
 * Manages toasts, modals, loading states, and sidebar
 */
export const useUIStore = create<UIStore>((set, get) => ({
  // Toasts
  toasts: [],

  addToast: (toast: Omit<Toast, 'id'>) => {
    const id = generateId();
    const newToast: Toast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto-dismiss if duration is set
    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },

  // Modals
  modal: {
    isOpen: false,
    title: '',
    content: null,
    showClose: true,
    closeOnOverlay: true,
  },

  openModal: (config: Omit<ModalConfig, 'isOpen'>) => {
    set({
      modal: {
        ...config,
        isOpen: true,
      },
    });
  },

  closeModal: () => {
    const { modal } = get();
    modal.onClose?.();
    set({
      modal: {
        isOpen: false,
        title: '',
        content: null,
      },
    });
  },

  // Loading
  isLoading: false,
  loadingMessage: undefined,

  setLoading: (loading: boolean, message?: string) => {
    set({
      isLoading: loading,
      loadingMessage: message,
    });
  },

  // Sidebar
  isSidebarOpen: false,

  toggleSidebar: () => {
    set((state) => ({
      isSidebarOpen: !state.isSidebarOpen,
    }));
  },

  setSidebarOpen: (open: boolean) => {
    set({
      isSidebarOpen: open,
    });
  },

  // Global loading
  isGlobalLoading: false,

  setGlobalLoading: (loading: boolean) => {
    set({
      isGlobalLoading: loading,
    });
  },
}));

/**
 * Hook helpers for common toast types
 */
export const toastHelpers = {
  success: (title: string, message?: string, duration?: number) => {
    useUIStore.getState().addToast({
      type: 'success',
      title,
      message,
      duration,
    });
  },
  error: (title: string, message?: string, duration?: number) => {
    useUIStore.getState().addToast({
      type: 'error',
      title,
      message,
      duration,
    });
  },
  warning: (title: string, message?: string, duration?: number) => {
    useUIStore.getState().addToast({
      type: 'warning',
      title,
      message,
      duration,
    });
  },
  info: (title: string, message?: string, duration?: number) => {
    useUIStore.getState().addToast({
      type: 'info',
      title,
      message,
      duration,
    });
  },
};

export default useUIStore;
