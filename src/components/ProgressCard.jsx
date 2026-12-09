import { AlertTriangle, Flame, Sparkles } from 'lucide-react';

/**
 * Editorial progress card combining a circular SVG progress ring,
 * a smooth linear bar, and concise contextual momentum cues.
 */
export function ProgressCard({ total, completed, overdue, highPriorityActive, onClickOverdue }) {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  const remaining = Math.max(total - completed, 0);

  // SVG ring geometry
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let encouragement = 'Add your first task to start building momentum.';
  if (total > 0 && percentage === 100) {
    encouragement = 'Every single task is checked off. Take a breath and enjoy the calm.';
  } else if (percentage >= 70) {
    encouragement = `Almost there — just ${remaining} ${remaining === 1 ? 'task' : 'tasks'} left to finish.`;
  } else if (percentage >= 30) {
    encouragement = `Steady progress. ${completed} done and ${remaining} still in motion.`;
  } else if (total > 0) {
    encouragement = `You have ${remaining} active ${remaining === 1 ? 'task' : 'tasks'}. Pick one small win to begin.`;
  }

  return (
    <section
      aria-label="Task completion progress"
      className="progress-rose-surface rounded-3xl p-5 sm:p-6 transition-all"
      style={{
        border: '1px solid var(--border-soft)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {/* Animated Progress Ring */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="relative w-[84px] h-[84px] flex items-center justify-center shrink-0">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 84 84"
              aria-hidden="true"
            >
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="var(--surface-light)"
                strokeWidth="7.5"
              />
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="var(--pink-primary)"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="font-display text-xl font-bold leading-none"
                style={{ color: 'var(--text-dark)' }}
              >
                {percentage}%
              </span>
            </div>
          </div>

          <div className="sm:hidden">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--pink-primary)' }}>
              Progress
            </p>
            <p className="font-display text-lg font-semibold mt-0.5" style={{ color: 'var(--text-dark)' }}>
              {completed} of {total} completed
            </p>
          </div>
        </div>

        {/* Right Details + Linear Progress Bar */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="hidden sm:block">
              <h2
                className="font-display text-lg sm:text-xl font-semibold leading-snug"
                style={{ color: 'var(--text-dark)' }}
              >
                {completed} of {total} {total === 1 ? 'task' : 'tasks'} completed
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {overdue > 0 && (
                <button
                  type="button"
                  onClick={onClickOverdue}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-transform hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--overdue-bg)',
                    color: 'var(--overdue-text)',
                    border: '1px solid var(--overdue-border)',
                  }}
                >
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{overdue} overdue</span>
                </button>
              )}

              {highPriorityActive > 0 && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--surface-light)',
                    color: 'var(--rose-deep)',
                  }}
                >
                  <Flame className="w-3.5 h-3.5" style={{ color: 'var(--pink-primary)' }} aria-hidden="true" />
                  <span>{highPriorityActive} high priority</span>
                </span>
              )}

              {total > 0 && percentage === 100 && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--surface-light)',
                    color: 'var(--rose-deep)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--pink-primary)' }} aria-hidden="true" />
                  <span>All caught up</span>
                </span>
              )}
            </div>
          </div>

          {/* Linear progress bar */}
          <div
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${completed} of ${total} tasks completed`}
            className="h-2.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--surface-light)' }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${percentage}%`,
                background: 'linear-gradient(90deg, #F472B6 0%, #EC4899 60%, #BE185D 100%)',
                transition: 'width 500ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>

          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            {encouragement}
          </p>
        </div>
      </div>
    </section>
  );
}
