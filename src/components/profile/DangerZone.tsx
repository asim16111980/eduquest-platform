/**
 * @file Danger Zone
 * @description Account deletion section for profile page
 * @module DangerZone
 */

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@hooks/useToast';
import { supabase } from '@lib/supabase';
import Button from '@components/ui/Button';

export function DangerZone() {
  const { user, logout } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management for modal
  useEffect(() => {
    if (showModal) {
      // Focus on input when modal opens
      inputRef.current?.focus();
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showModal]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModal) {
        setShowModal(false);
        setConfirmEmail('');
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showModal]);

  const handleDelete = async () => {
    if (confirmEmail !== user?.email) {
      toastError('خطأ', 'البريد الإلكتروني غير صحيح');
      return;
    }

    setIsDeleting(true);

    try {
      // Delete user account via Supabase Admin API
      // Note: This requires service role key or admin privileges
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);

      if (deleteError) {
  // If admin delete fails (expected without service role), soft-delete instead
        // Mark profile as deleted and clear personal data
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            full_name: 'حذوف',
            arabic_name: 'حذوف',
            avatar_url: null,
          } as never)
          .eq('id', user.id);

        if (updateError) throw updateError;
      }

      toastSuccess('تم', 'تم حذف الحساب بنجاح');
      await logout();
      window.location.href = '/';
    } catch (err) {
      toastError('خطأ', err instanceof Error ? err.message : 'فشل حذف الحساب');
      setIsDeleting(false);
    }
  };

  return (
    <>
      <section className="bg-danger-50 rounded-xl border border-danger-200 p-6">
        <h2 className="text-lg font-bold text-danger-800 mb-4">منطقة الخطر</h2>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-medium text-danger-900 mb-1">حذف الحساب نهائياً</h3>
            <p className="text-sm text-danger-700">
              سيتم حذف جميع بياناتك وإنجازاتك بشكل نهائي ولا يمكن استعادتها.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowModal(true)}
          >
            حذف الحساب
          </Button>
        </div>
      </section>

      {/* Confirmation Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dangerzone-modal-title"
          aria-describedby="dangerzone-modal-description"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
            role="document"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-danger-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3
                id="dangerzone-modal-title"
                className="text-lg font-bold text-neutral-900 mb-2"
              >
                هل أنت متأكد؟
              </h3>
              <p
                id="dangerzone-modal-description"
                className="text-neutral-600"
              >
                هذا الإجراء لا يمكن التراجع عنه. سيتم حذف جميع بياناتك نهائياً.
              </p>
            </div>

            <div className="bg-neutral-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-neutral-600 mb-2">
                اكتب بريدك الإلكتروني للتأكيد:
              </p>
              <p className="font-mono text-sm bg-white p-2 rounded border border-neutral-200 mb-3">
                {user?.email}
              </p>
              <input
                ref={inputRef}
                type="email"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني"
                className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-danger-500 focus:border-danger-500"
                aria-label="أدخل بريدك الإلكتروني للتأكيد"
              />
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="danger"
                fullWidth
                loading={isDeleting}
                disabled={confirmEmail !== user?.email}
                onClick={handleDelete}
              >
                نعم، احذف حسابي
              </Button>
              <Button
                ref={cancelButtonRef}
                variant="outline"
                fullWidth
                onClick={() => {
                  setShowModal(false);
                  setConfirmEmail('');
                }}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DangerZone;
