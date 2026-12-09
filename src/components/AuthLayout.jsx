import { Moon, Sun, Check, Calendar, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LoveSignature } from './LoveSignature';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Editorial split layout for Login, Sign Up, Forgot Password, and Reset Password pages.
 * Pairs a bespoke warm-rose botanical & tactile task-preview illustration panel
 * with a clean, spacious form canvas.
 */
export function AuthLayout({ title, subtitle, children, footer }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12"
      style={{ backgroundColor: 'var(--bg-soft)' }}
    >
      {/* Left Visual Rose Panel (Desktop split) */}
      <aside className="auth-rose-panel relative hidden lg:flex lg:col-span-5 xl:col-span-6 flex-col justify-between p-10 xl:p-14 overflow-hidden text-[#FFF1F5]">
        {/* Organic decorative botanical rings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] opacity-20"
          fill="none"
        >
          <circle cx="300" cy="300" r="240" stroke="#FFF1F5" strokeWidth="1.5" />
          <circle cx="300" cy="300" r="175" stroke="#FFF1F5" strokeWidth="1.5" strokeDasharray="6 10" />
          <circle cx="300" cy="300" r="110" stroke="#FFF1F5" strokeWidth="1.5" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -bottom-24 -left-20 w-[340px] h-[340px] opacity-15"
          fill="none"
        >
          <path
            d="M40 340C100 180 220 90 360 60C330 220 240 330 40 340Z"
            fill="#FFF1F5"
          />
        </svg>

        {/* Brand Header */}
        <div className="relative z-10">
          <BrandLogo size="lg" inverted />
        </div>

        {/* Center Bespoke Frosted Preview Composition */}
        <div className="relative z-10 my-auto py-8 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#FFF1F5] mb-6">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Calm, private task clarity</span>
          </div>

          <h2 className="font-display text-4xl xl:text-[2.75rem] font-semibold leading-[1.15] text-[#FFF1F5] mb-4">
            A softer place to organize every day.
          </h2>
          <p className="text-[#FCE7F3]/90 text-sm xl:text-base leading-relaxed mb-9">
            Capture priorities, sort by due date, drag tasks into your ideal rhythm, and keep everything privately synced to your account.
          </p>

          {/* Editorial floating preview cards (visual illustration, not repetitive stats) */}
          <div className="space-y-3 animate-float-gentle" aria-hidden="true">
            <div className="rounded-2xl bg-white/16 backdrop-blur-md border border-white/25 p-4 shadow-lg">
              <div className="flex items-center gap-3.5">
                <span className="w-6 h-6 rounded-full bg-[#FFF1F5] text-[#9D174D] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium line-through text-[#FFF1F5]/75 truncate">
                    Finalize spring design notes
                  </p>
                  <p className="text-xs text-[#FCE7F3]/75">Creative · Completed</p>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium text-[#FFF1F5]">
                  Done
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF1F5] text-[#3B1D2A] p-4 shadow-xl translate-x-4">
              <div className="flex items-center gap-3.5">
                <span className="w-6 h-6 rounded-full border-2 border-[#EC4899] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#3B1D2A] truncate">
                    Book weekend ceramic workshop
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-[#754A5C]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#EC4899]" />
                      Today
                    </span>
                    <span>·</span>
                    <span>Personal</span>
                  </div>
                </div>
                <span className="rounded-full bg-[#FFE4EA] text-[#9F1239] px-2.5 py-0.5 text-[11px] font-semibold">
                  High
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FCE7F3]/85">
          <LoveSignature variant="subtle" inverted />
        </div>
      </aside>

      {/* Right Form Area */}
      <main className="lg:col-span-7 xl:col-span-6 flex flex-col min-h-screen">
        {/* Top bar (mobile pink accent header + theme toggle) */}
        <header className="flex items-center justify-between px-5 sm:px-8 py-5">
          <div className="lg:hidden">
            <BrandLogo size="md" />
          </div>
          <div className="hidden lg:block" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="pink-btn-secondary inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </header>

        {/* Mobile blush banner accent */}
        <div className="lg:hidden mx-5 mb-2 rounded-2xl auth-rose-panel px-5 py-4 text-[#FFF1F5]">
          <p className="font-display text-lg font-semibold leading-snug">
            A softer place to organize every day.
          </p>
          <p className="text-xs text-[#FCE7F3]/90 mt-1">
            Private tasks, priorities, and calm momentum.
          </p>
        </div>

        {/* Centered Form Card */}
        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-6 sm:py-10">
          <div className="w-full max-w-[440px]">
            <div className="mb-7">
              <h1
                className="font-display text-3xl sm:text-[2.15rem] font-semibold leading-tight"
                style={{ color: 'var(--text-dark)' }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            <div className="pink-card rounded-3xl p-6 sm:p-8">{children}</div>

            {footer && (
              <div
                className="mt-6 text-center text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {footer}
              </div>
            )}

            <div className="mt-7 text-center safe-bottom">
              <LoveSignature variant="pill" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
