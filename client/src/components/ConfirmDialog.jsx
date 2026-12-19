import { useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap.js';

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  useFocusTrap(isOpen, dialogRef, onCancel);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--backdrop-scrim)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        tabIndex={-1}
        className="w-full max-w-md rounded border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-control)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <h2
          id="confirm-dialog-title"
          className="font-editorial text-xl font-semibold"
          style={{ color: 'var(--ink-primary)' }}
        >
          {title}
        </h2>
        <p
          id="confirm-dialog-desc"
          className="mt-2 text-sm leading-relaxed"
          style={{ color: 'var(--ink-secondary)' }}
        >
          {message}
        </p>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded border px-4 py-2 text-sm font-medium"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--ink-primary)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] rounded px-4 py-2 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--stage-rejected-ink)',
              color: '#FFFFFF',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
