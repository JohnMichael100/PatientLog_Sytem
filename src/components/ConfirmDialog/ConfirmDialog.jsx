import React, { useEffect } from 'react';
import './ConfirmDialog.css';

/**
 * ============================================================================
 * ConfirmDialog Component
 * ============================================================================
 * Clean modal confirmation dialog used before CRUD mutations (Create/Save,
 * Update, Delete, Reset) to prevent accidental human error.
 */
export function ConfirmDialog({
  dialog,
  onConfirm,
  onCancel
}) {
  useEffect(() => {
    if (!dialog) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog, onCancel]);

  if (!dialog) {
    return null;
  }

  const isDanger = dialog.variant === 'danger';

  return (
    <div
      className="confirm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="confirm-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-header">
          <h3 id="confirm-dialog-title" className="confirm-title">
            {dialog.title}
          </h3>
          <button
            type="button"
            className="confirm-close-x"
            onClick={onCancel}
            aria-label="Close confirmation"
          >
            &times;
          </button>
        </div>

        <p className="confirm-message">{dialog.message}</p>

        {dialog.detail && (
          <div className="confirm-detail">{dialog.detail}</div>
        )}

        <div className="confirm-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
          >
            {dialog.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            className={isDanger ? 'btn-danger' : 'btn-primary'}
            onClick={onConfirm}
          >
            {dialog.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
