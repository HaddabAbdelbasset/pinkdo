import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, Mail } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordInput } from '../components/PasswordInput';
import { useAuth } from '../contexts/AuthContext';
import { EMAIL_REGEX } from '../lib/constants';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Please enter your password.';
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

    const { error } = await signIn({ email, password });
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    navigate(redirectTarget, { replace: true });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to view your private tasks and pick up right where you left off."
      footer={
        <p>
          New to PinkDo?{' '}
          <Link
            to="/signup"
            className="font-semibold hover:underline"
            style={{ color: 'var(--pink-cta)' }}
          >
            Create an account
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

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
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
              id="login-email"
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
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              className="pink-input w-full rounded-2xl pl-10 pr-4 py-3 text-sm"
              style={fieldErrors.email ? { borderColor: '#E11D48' } : undefined}
            />
          </div>
          {fieldErrors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="text-xs font-medium"
              style={{ color: 'var(--overdue-text)' }}
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={submitting}
          error={fieldErrors.password}
          rightLabel={
            <Link
              to="/forgot-password"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--pink-cta)' }}
            >
              Forgot password?
            </Link>
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="pink-btn-primary w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm cursor-pointer mt-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            <>
              <span>Log in</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
