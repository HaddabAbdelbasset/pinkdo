import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../contexts/AuthContext';
import { evaluatePasswordStrength } from '../lib/constants';

/**
 * Landing page for Supabase's password recovery email link (/reset-password).
 */
export function ResetPasswordPage() {
  const { updatePassword, session, loading } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};

    if (!strength.meetsMinimum) {
      errs.password = 'Password must be at least 8 characters and include a letter and a number.';
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    setDone(true);
    window.setTimeout(() => {
      navigate('/', { replace: true });
    }, 1500);
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Pick a strong password you haven’t used before."
      footer={
        <Link
          to="/login"
          className="font-semibold hover:underline"
          style={{ color: 'var(--pink-cta)' }}
        >
          Return to log in
        </Link>
      }
    >
      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Verifying reset link…</span>
        </div>
      ) : done ? (
        <div className="text-center py-4 space-y-3">
          <div
            className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--priority-low-bg)', color: 'var(--priority-low-text)' }}
          >
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--text-dark)' }}>
            Password updated
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Redirecting you to your PinkDo workspace…
          </p>
        </div>
      ) : !session ? (
        <div className="text-center py-4 space-y-4">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            This password reset link is invalid or has expired. Request a fresh link to continue.
          </p>
          <Link
            to="/forgot-password"
            className="pink-btn-primary inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm"
          >
            Request new reset link
          </Link>
        </div>
      ) : (
        <>
          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium"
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
            <PasswordInput
              id="reset-password"
              name="password"
              label="New password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
              }}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              disabled={submitting}
              error={fieldErrors.password}
            />

            <PasswordInput
              id="reset-confirm-password"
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

            <button
              type="submit"
              disabled={submitting}
              className="pink-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm cursor-pointer mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Updating password…</span>
                </>
              ) : (
                <span>Update password</span>
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
