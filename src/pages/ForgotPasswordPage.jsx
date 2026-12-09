import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Mail, MailCheck } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { useAuth } from '../contexts/AuthContext';
import { EMAIL_REGEX } from '../lib/constants';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email.trim()) {
      setFieldError('Please enter your email address.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setFieldError('Please enter a valid email address.');
      return;
    }

    setFieldError('');
    setSubmitting(true);

    const { error } = await requestPasswordReset(email);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    setSentTo(email.trim().toLowerCase());
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email tied to your PinkDo account and we’ll send a secure reset link."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold hover:underline"
          style={{ color: 'var(--pink-cta)' }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to log in</span>
        </Link>
      }
    >
      {sentTo ? (
        <div className="text-center py-3 space-y-4">
          <div
            className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--surface-light)',
              color: 'var(--pink-primary)',
            }}
          >
            <MailCheck className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2
              className="font-display text-xl font-semibold"
              style={{ color: 'var(--text-dark)' }}
            >
              Reset email sent
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              If an account exists for{' '}
              <strong style={{ color: 'var(--text-dark)' }}>{sentTo}</strong>,
              you’ll receive a password reset link shortly. Don’t forget to check your spam folder.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSentTo('')}
            className="pink-btn-secondary rounded-2xl px-5 py-2.5 text-sm cursor-pointer"
          >
            Try another email
          </button>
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

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium"
                style={{ color: 'var(--text-dark)' }}
              >
                Email address
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                >
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError) setFieldError('');
                  }}
                  placeholder="you@example.com"
                  disabled={submitting}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? 'forgot-email-error' : undefined}
                  className="pink-input w-full rounded-2xl pl-10 pr-4 py-3 text-sm"
                  style={fieldError ? { borderColor: '#E11D48' } : undefined}
                />
              </div>
              {fieldError && (
                <p
                  id="forgot-email-error"
                  role="alert"
                  className="text-xs font-medium"
                  style={{ color: 'var(--overdue-text)' }}
                >
                  {fieldError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pink-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Sending reset link…</span>
                </>
              ) : (
                <span>Send password reset email</span>
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
