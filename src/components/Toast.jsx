import { AlertCircle, CheckCircle2, X } from 'lucide-react';

/**
 * Subtle rose-tinted toast notification for action feedback.
 */
export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 sm:top-auto sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 sm:max-w-sm animate-toast-in"
    >
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl"
        style={{
          backgroundColor: isError ? 'var(--overdue-bg)' : 'var(--surface-card)',
          color: isError ? 'var(--overdue-text)' : 'var(--text-dark)',
          border: `1px solid ${isError ? 'var(--overdue-border)' : 'var(--border-strong)'}`,
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--overdue-text)' }} aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--pink-primary)' }} aria-hidden="true" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
