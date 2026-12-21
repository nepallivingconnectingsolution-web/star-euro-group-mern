/* Shared admin UI: the toast container and a modal shell, using the classes of the original admin.css */
import { useCallback, useEffect, useState } from 'react';
import { ToastContext } from './toastContext';
import { ConfirmContext } from './confirmContext';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div id="toast-container" className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function Modal({ open, title, onClose, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-bg open" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
        {footer && <div className="modal-actions">{footer}</div>}
      </div>
    </div>
  );
}

/* the confirmation card: askConfirm({ title, message, confirmLabel, danger }) returns a promise of true or false */
export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const ask = useCallback((options) => new Promise((resolve) => {
    setDialog({ ...options, resolve });
  }), []);

  function answer(value) {
    if (dialog) dialog.resolve(value);
    setDialog(null);
  }

  useEffect(() => {
    if (!dialog) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { dialog.resolve(false); setDialog(null); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialog]);

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {dialog && (
        <div className="confirm-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) answer(false); }}>
          <div className="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
            <h3 id="confirm-title">{dialog.title || 'Please confirm'}</h3>
            <p id="confirm-message">{dialog.message}</p>
            <div className="confirm-actions">
              <button type="button" className="confirm-btn cancel" onClick={() => answer(false)}>
                {dialog.cancelLabel || 'Cancel'}
              </button>
              <button type="button" className={`confirm-btn ok${dialog.danger ? ' danger' : ''}`} autoFocus onClick={() => answer(true)}>
                {dialog.confirmLabel || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
