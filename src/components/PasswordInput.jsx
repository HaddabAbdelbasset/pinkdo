import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Accessible password input with an integrated "Show / Hide password" toggle
 * and inline error reporting.
 */
export function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  error,
  disabled = false,
  required = true,
  rightLabel = null,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-medium"
          style={{ color: 'var(--text-dark)' }}
        >
          {label}
        </label>
        {rightLabel}
      </div>

      <div className="relative">
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--text-subtle)' }}
          aria-hidden="true"
        >
          <Lock className="w-4 h-4" />
        </span>

        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="pink-input w-full rounded-2xl pl-10 pr-11 py-3 text-sm"
          style={error ? { borderColor: '#E11D48' } : undefined}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-colors cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium"
          style={{ color: 'var(--overdue-text)' }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
