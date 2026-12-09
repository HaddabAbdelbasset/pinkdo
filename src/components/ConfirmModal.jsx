import { useEffect } from 'react';
import { Loader2, Trash2 } from 'lucide-react';

/**
 * Clean accessible confirmation modal for irreversible actions (e.g., deleting a task).
 */
export function ConfirmModal({ open, title, message, confirmLabel = 'Delete', loading = false, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => !loading && onCancel()}
        aria-hidden="true"
      />

      <div
        className="relative z-10 w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-6 safe-bottom animate-sheet-up"
        style={{
          backgroundColor: 'var(--surface-card)',
          border: '1px solid var(--border-soft)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div
          className="sm:hidden mx-auto mb-4 h-1.5 w-12 rounded-full"
          style={{ backgroundColor: 'var(--border-strong)' }}
          aria-hidden="true"
        />
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4"
          style={{
            backgroundColor: 'var(--overdue-bg)',
            color: 'var(--overdue-text)',
          }}
        >
          <Trash2 className="w-5 h-5" aria-hidden="true" />
        </div>

        <h2
          id="confirm-modal-title"
          className="font-display text-xl font-semibold"
          style={{ color: 'var(--text-dark)' }}
        >
          {title}
        </h2>
        <p
          id="confirm-modal-desc"
          className="mt-2 text-sm leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {message}
        </p>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 mt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="pink-btn-secondary w-full sm:w-auto rounded-2xl px-4 py-3 sm:py-2.5 text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 sm:py-2.5 text-sm font-semibold text-white transition-opacity cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: '#BE123C' }}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
