import { useEffect, useState } from 'react';
import { AlertCircle, Check, KeyRound, Loader2, X } from 'lucide-react';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../contexts/AuthContext';
import { evaluatePasswordStrength } from '../lib/constants';

const STRENGTH_COLORS = ['#E11D48', '#E11D48', '#D97706', '#EC4899', '#16A34A'];

/**
 * Accessible modal / mobile bottom-sheet that lets any signed-in user
 * change their password directly from inside their account.
 */
export function ChangePasswordModal({ open, onClose, onSuccess }) {
  const { user, displayName, changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  useEffect(() => {
    if (!open) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFieldErrors({});
    setFormError('');
    setSubmitting(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const validate = () => {
    const errs = {};
    if (!currentPassword) {
      errs.currentPassword = 'Please enter your current password.';
    }
    if (!strength.meetsMinimum) {
      errs.newPassword = 'New password must be at least 8 characters and include a letter and a number.';
    } else if (newPassword === currentPassword) {
      errs.newPassword = 'Your new password must be different from your current password.';
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const { error } = await changePassword({ currentPassword, newPassword });
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    onSuccess?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-heading"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div
        className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 safe-bottom animate-sheet-up max-h-[92dvh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--surface-card)',
          border: '1px solid var(--border-soft)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* Mobile drag indicator pill */}
        <div
          className="sm:hidden mx-auto mb-4 h-1.5 w-12 rounded-full"
          style={{ backgroundColor: 'var(--border-strong)' }}
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--surface-light)',
                color: 'var(--pink-primary)',
              }}
            >
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="change-password-heading"
                className="font-display text-xl sm:text-2xl font-semibold leading-tight"
                style={{ color: 'var(--text-dark)' }}
              >
                Change password
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Signed in as <strong style={{ color: 'var(--text-dark)' }}>{displayName}</strong> ({user?.email})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close change password dialog"
            className="p-2.5 -mr-1.5 rounded-xl transition-colors cursor-pointer hover:bg-[var(--surface-light)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium"
            style={{
              backgroundColor: 'var(--overdue-bg)',
              color: 'var(--overdue-text)',
              border: '1px solid var(--overdue-border)',
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={user?.email || ''}
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
          />
          <PasswordInput
            id="account-current-password"
            name="currentPassword"
            label="Current password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (fieldErrors.currentPassword) {
                setFieldErrors((prev) => ({ ...prev, currentPassword: '' }));
              }
            }}
            placeholder="Enter your current password"
            autoComplete="current-password"
            disabled={submitting}
            error={fieldErrors.currentPassword}
          />

          <div className="space-y-2">
            <PasswordInput
              id="account-new-password"
              name="newPassword"
              label="New password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.newPassword) {
                  setFieldErrors((prev) => ({ ...prev, newPassword: '' }));
                }
              }}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              disabled={submitting}
              error={fieldErrors.newPassword}
            />

            {newPassword.length > 0 && (
              <div className="space-y-2 pt-0.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {[1, 2, 3, 4].map((segment) => (
                    <span
                      key={segment}
                      className="h-1.5 flex-1 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          strength.score >= segment
                            ? STRENGTH_COLORS[strength.score]
                            : 'var(--surface-light)',
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {[
                      { ok: strength.checks?.hasMinLen, text: '8+ chars' },
                      { ok: strength.checks?.hasLetter, text: 'Letter' },
                      { ok: strength.checks?.hasNumber, text: 'Number' },
                    ].map((rule) => (
                      <span
                        key={rule.text}
                        className="inline-flex items-center gap-1"
                        style={{ color: rule.ok ? 'var(--priority-low-text)' : 'var(--text-subtle)' }}
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                        {rule.text}
                      </span>
                    ))}
                  </div>
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {strength.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          <PasswordInput
            id="account-confirm-new-password"
            name="confirmPassword"
            label="Confirm new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }
            }}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            disabled={submitting}
            error={fieldErrors.confirmPassword}
          />

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="pink-btn-secondary w-full sm:w-auto rounded-2xl px-5 py-3 sm:py-2.5 text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="pink-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 sm:py-2.5 text-sm cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>Update password</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
