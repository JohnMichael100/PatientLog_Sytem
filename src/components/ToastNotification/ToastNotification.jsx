import React from 'react';
import './ToastNotification.css';

/**
 * ============================================================================
 * ToastNotification Component
 * ============================================================================
 * Minimal floating status notification.
 */
export function ToastNotification({ toast, onClose }) {
  if (!toast || !toast.message) {
    return null;
  }

  const toastTypeClass =
    toast.type === 'warning' ? 'toast-warning' : 'toast-success';

  return (
    <div className={`toast-container ${toastTypeClass}`} role="status">
      <span>{toast.message}</span>
      <button
        type="button"
        className="toast-close-btn"
        onClick={onClose}
        aria-label="Close notification"
      >
        &times;
      </button>
    </div>
  );
}
