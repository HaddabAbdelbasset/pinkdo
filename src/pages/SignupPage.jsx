import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Mail,
  MailCheck,
  User,
} from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../contexts/AuthContext';
import { EMAIL_REGEX, evaluatePasswordStrength } from '../lib/constants';

const STRENGTH_COLORS = ['#E11D48', '#E11D48', '#D97706', '#EC4899', '#16A34A'];

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');

  const strength = evaluatePasswordStrength(password);

  const validate = () => {
    const errs = {};
    if (fullName.trim().length < 2) {
      errs.fullName = 'Please enter your name (at least 2 characters).';
    }
    if (!email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!strength.meetsMinimum) {
      errs.password = 'Password must be at least 8 characters and include a letter and a number.';
    }
    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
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

    const { error, needsEmailConfirmation } = await signUp({
      fullName,
      email,
      password,
    });

    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    if (needsEmailConfirmation) {
      setConfirmationEmail(email.trim().toLowerCase());
      return;
    }

    navigate('/', { replace: true });
  };

  if (confirmationEmail) {
    return (
      <AuthLayout
        title="Check your inbox"
        subtitle="One quick step before your personal workspace is ready."
        footer={
          <Link
            to="/login"
            className="font-semibold hover:underline"
            style={{ color: 'var(--pink-cta)' }}
          >
            Back to log in
          </Link>
        }
      >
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
              Confirmation link sent
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              We sent a verification link to{' '}
              <strong style={{ color: 'var(--text-dark)' }}>{confirmationEmail}</strong>.
              Open the email to activate your PinkDo account, then log in.
            </p>
          </div>

          <Link
            to="/login"
            className="pink-btn-primary inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm mt-2"
          >
            <span>Go to log in</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing your day in a calm, private space built just for you."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold hover:underline"
            style={{ color: 'var(--pink-cta)' }}
          >
            Log in
          </Link>
        </p>
      }
    >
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
        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium"
            style={{ color: 'var(--text-dark)' }}
          >
            Name
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-subtle)' }}
              aria-hidden="true"
            >
              <User className="w-4 h-4" />
            </span>
            <input
              id="signup-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: '' }));
              }}
              placeholder="Your name"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? 'signup-name-error' : undefined}
              className="pink-input w-full rounded-2xl pl-10 pr-4 py-3 text-sm"
              style={fieldErrors.fullName ? { borderColor: '#E11D48' } : undefined}
            />
          </div>
          {fieldErrors.fullName && (
            <p
              id="signup-name-error"
              role="alert"
              className="text-xs font-medium"
              style={{ color: 'var(--overdue-text)' }}
            >
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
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
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="you@example.com"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
              className="pink-input w-full rounded-2xl pl-10 pr-4 py-3 text-sm"
              style={fieldErrors.email ? { borderColor: '#E11D48' } : undefined}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="signup-email-error"
              role="alert"
              className="text-xs font-medium"
              style={{ color: 'var(--overdue-text)' }}
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password + Live Strength Indicator */}
        <div className="space-y-2">
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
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

          {password.length > 0 && (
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

        {/* Confirm Password */}
        <PasswordInput
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }
          }}
          placeholder="Re-enter your password"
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
              <span>Creating account…</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
