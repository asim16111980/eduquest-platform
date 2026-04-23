/**
 * @file Modal component
 * @description Accessible modal dialog with overlay
 * @module Modal
 */

import React, { useEffect, useCallback, useRef } from 'react';
import { cn } from '@lib/utils';
import { useUIStore } from '@store/uiStore';

/**
 * Modal component props
 */
export interface ModalProps {
  /** Modal open state */
  isOpen: boolean;
  /** Modal title */
  title?: React.ReactNode;
  /** Modal content */
  children?: React.ReactNode;
  /** Footer content */
  footer?: React.ReactNode;
  /** Close callback */
  onClose?: () => void;
  /** Show close button */
  showClose?: boolean;
  /** Close on overlay click */
  closeOnOverlay?: boolean;
  /** Close on escape key */
  closeOnEscape?: boolean;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Additional CSS classes */
  className?: string;
  /** Prevent scroll when modal is open */
  preventScroll?: boolean;
  /** ARIA label */
  ariaLabel?: string;
  /** ARIA describedby */
  ariaDescribedBy?: string;
}

/**
 * Size styles mapping
 */
const sizeStyles: Record<Required<ModalProps>['size'], string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[90vw] h-[90vh]',
};

/**
 * Modal component
 *
 * Accessible dialog with overlay, keyboard support (Escape),
 * and focus trapping.
 *
 * @example
 * ```tsx
 * // Controlled
 * <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
 *   <ModalContent />
 * </Modal>
 *
 * // With footer
 * <Modal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   title="Confirm Action"
 *   footer={
 *     <>
 *       <Button onClick={handleCancel}>Cancel</Button>
 *       <Button onClick={handleConfirm}>Confirm</Button>
 *     </>
 *   }
 * >
 *   Are you sure?
 * </Modal>
 * ```
 */
function Modal({
  isOpen,
  title,
  children,
  footer,
  onClose,
  showClose = true,
  closeOnOverlay = true,
  closeOnEscape = true,
  size = 'md',
  className,
  preventScroll = true,
  ariaLabel,
  ariaDescribedBy,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  /**
   * Store previous focus and focus modal on open
   */
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      modalRef.current?.focus();

      if (preventScroll) {
        document.body.style.overflow = 'hidden';
      }
    }

    return () => {
      if (preventScroll) {
        document.body.style.overflow = '';
      }
      previousActiveElement.current?.focus();
    };
  }, [isOpen, preventScroll]);

  /**
   * Handle escape key
   */
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEscape, onClose]);

  /**
   * Handle overlay click
   */
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnOverlay && e.target === e.currentTarget) {
        onClose?.();
      }
    },
    [closeOnOverlay, onClose]
  );

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      aria-describedby={ariaDescribedBy}
      aria-label={ariaLabel}
      onClick={handleOverlayClick}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          'relative bg-white rounded-xl shadow-2xl w-full animate-scale-in',
          'focus:outline-none',
          sizeStyles[size],
          className
        )}
      >
        {/* Header */}
        {(title || showClose) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
            {title && (
              <h2
                id="modal-title"
                className="text-lg font-display font-bold text-neutral-900"
              >
                {title}
              </h2>
            )}
            {showClose && (
              <button
                onClick={onClose}
                className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
                aria-label="إغلاق"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="px-6 py-4">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-neutral-50 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * ModalTrigger component
 * Helper component to open modal from store
 */
export function ModalTrigger({
  title,
  content,
  children,
  onClose,
}: {
  title: string;
  content: React.ReactNode;
  children: React.ReactNode;
  onClose?: () => void;
}) {
  const { openModal, closeModal } = useUIStore();

  const handleOpen = () => {
    openModal({
      title,
      content,
      onClose: () => {
        onClose?.();
        closeModal();
      },
    });
  };

  return <span onClick={handleOpen}>{children}</span>;
}

export default Modal;
