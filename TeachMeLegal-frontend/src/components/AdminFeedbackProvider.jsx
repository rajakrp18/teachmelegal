"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { IconCheckCircle, IconX } from './Icons';

const AdminFeedbackContext = createContext({
  notify: () => {},
  confirmAction: async () => false,
});

export function useAdminFeedback() {
  return useContext(AdminFeedbackContext);
}

export default function AdminFeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const resolverRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'info') => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message: String(message || ''), type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const confirmAction = useCallback(({
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
  }) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setConfirmState({ title, message, confirmLabel, cancelLabel, variant });
    });
  }, []);

  const closeConfirm = useCallback((confirmed) => {
    setConfirmState(null);
    if (resolverRef.current) {
      resolverRef.current(Boolean(confirmed));
      resolverRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!confirmState) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeConfirm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmState, closeConfirm]);

  return (
    <AdminFeedbackContext.Provider value={{ notify, confirmAction }}>
      {children}

      {/* Floating Glass Toast Notifications */}
      {toasts.length > 0 && (
        <div className="admin-toast-stack" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`admin-toast is-${t.type}`}>
              <IconCheckCircle size={16} style={{ flexShrink: 0 }} />
              <span className="admin-toast-msg">{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="admin-toast-close"
                aria-label="Dismiss notification"
              >
                <IconX size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Glossy In-App Confirmation Dialog */}
      {confirmState && (
        <div className="admin-modal-backdrop" onClick={() => closeConfirm(false)}>
          <div
            className="admin-confirm-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={confirmState.title}
          >
            <h3 className="admin-confirm-title">{confirmState.title}</h3>
            <p className="admin-confirm-msg">{confirmState.message}</p>
            <div className="admin-confirm-actions">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => closeConfirm(false)}
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                className={
                  confirmState.variant === 'danger'
                    ? 'admin-btn admin-btn-danger-solid'
                    : 'admin-btn admin-btn-primary'
                }
                onClick={() => closeConfirm(true)}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminFeedbackContext.Provider>
  );
}
