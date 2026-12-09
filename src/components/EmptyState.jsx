import { Plus, RotateCcw } from 'lucide-react';

/**
 * Warm illustrated empty state tailored to whether the user has no tasks yet
 * or simply filtered down to zero matching results.
 */
export function EmptyState({ hasTasks, onCreateTask, onResetFilters }) {
  return (
    <div
      className="rounded-3xl px-6 py-12 sm:py-16 text-center flex flex-col items-center justify-center"
      style={{
        backgroundColor: 'var(--surface-card)',
        border: '1.5px dashed var(--border-strong)',
      }}
    >
      {/* Bespoke minimal rose notebook SVG illustration */}
      <svg
        width="108"
        height="108"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="mb-5"
      >
        <circle cx="60" cy="60" r="52" fill="var(--surface-light)" />
        <rect
          x="32"
          y="26"
          width="56"
          height="68"
          rx="14"
          fill="var(--surface-card)"
          stroke="var(--border-strong)"
          strokeWidth="2.5"
        />
        <circle cx="46" cy="48" r="5" stroke="var(--pink-primary)" strokeWidth="2.5" />
        <path d="M57 48H76" stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="64" r="5" fill="var(--pink-primary)" />
        <path
          d="M43.8 64.2L45.4 65.8L48.5 62.5"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M57 64H72" stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="80" r="5" stroke="var(--border-strong)" strokeWidth="2.5" />
        <path d="M57 80H69" stroke="var(--border-soft)" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <h3
        className="font-display text-xl sm:text-2xl font-semibold"
        style={{ color: 'var(--text-dark)' }}
      >
        {hasTasks ? 'No tasks match your filters' : 'A fresh page awaits'}
      </h3>

      <p
        className="mt-2 max-w-sm text-sm leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        {hasTasks
          ? 'Try clearing your search query or adjusting the status, priority, or category filters.'
          : 'Capture what matters today — add your first task with a due date, priority, and category.'}
      </p>

      <div className="mt-6">
        {hasTasks ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="pink-btn-secondary inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateTask}
            className="pink-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create your first task</span>
          </button>
        )}
      </div>
    </div>
  );
}
