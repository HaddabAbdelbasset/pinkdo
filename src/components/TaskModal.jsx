import { useEffect, useRef, useState } from 'react';
import { Calendar, Loader2, X } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  getTodayISO,
  PRIORITIES,
  validateTaskInput,
} from '../lib/constants';

/**
 * Accessible modal dialog for creating or editing a task with full client validation.
 */
export function TaskModal({
  open,
  mode = 'create',
  initialTask = null,
  existingCategories = [],
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Personal');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const titleInputRef = useRef(null);

  const suggestedCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setDueDate(initialTask.due_date || '');
      setPriority(initialTask.priority || 'medium');
      setCategory(initialTask.category || 'Personal');
    } else {
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
      setCategory('Personal');
    }
    setErrors({});
    setSubmitError('');
    setSubmitting(false);

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [open, mode, initialTask]);

  // Close on Escape key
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

  const setQuickDate = (daysFromToday) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setDueDate(iso);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateTaskInput({
      title,
      description,
      priority,
      category,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);

    const result = await onSave({
      title: title.trim(),
      description: description.trim(),
      due_date: dueDate || null,
      priority,
      category: category.trim(),
    });

    setSubmitting(false);
    if (result?.error) {
      setSubmitError(result.error);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-heading"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      {/* Modal Panel (Bottom Sheet on mobile, centered card on desktop) */}
      <div
        className="relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 safe-bottom animate-sheet-up max-h-[92dvh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--surface-card)',
          border: '1px solid var(--border-soft)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* Mobile bottom-sheet handle */}
        <div
          className="sm:hidden mx-auto mb-4 h-1.5 w-12 rounded-full"
          style={{ backgroundColor: 'var(--border-strong)' }}
          aria-hidden="true"
        />
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2
              id="task-modal-heading"
              className="font-display text-2xl font-semibold"
              style={{ color: 'var(--text-dark)' }}
            >
              {mode === 'edit' ? 'Edit task' : 'Create a new task'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {mode === 'edit'
                ? 'Update the details below to keep your list current.'
                : 'Add a clear title, optional notes, due date, and priority.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 rounded-xl transition-colors cursor-pointer hover:bg-[var(--surface-light)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-4 rounded-2xl px-4 py-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--overdue-bg)',
              color: 'var(--overdue-text)',
              border: '1px solid var(--overdue-border)',
            }}
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="task-title"
              className="block text-sm font-medium"
              style={{ color: 'var(--text-dark)' }}
            >
              Title <span style={{ color: 'var(--pink-primary)' }}>*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              maxLength={200}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g., Prepare design presentation slides"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className="pink-input w-full rounded-2xl px-4 py-3 text-sm"
              style={errors.title ? { borderColor: '#E11D48' } : undefined}
            />
            {errors.title && (
              <p id="task-title-error" role="alert" className="text-xs font-medium" style={{ color: 'var(--overdue-text)' }}>
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="block text-sm font-medium"
                style={{ color: 'var(--text-dark)' }}
              >
                Description <span className="text-xs font-normal" style={{ color: 'var(--text-subtle)' }}>(optional)</span>
              </label>
              <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                {description.length}/2000
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context, links, or checklist reminders…"
              className="pink-input w-full rounded-2xl px-4 py-3 text-sm resize-y"
            />
            {errors.description && (
              <p role="alert" className="text-xs font-medium" style={{ color: 'var(--overdue-text)' }}>
                {errors.description}
              </p>
            )}
          </div>

          {/* Priority + Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Priority */}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium" style={{ color: 'var(--text-dark)' }}>
                Priority
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITIES.map((p) => {
                  const selected = priority === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setPriority(p.value)}
                      aria-pressed={selected}
                      className="rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--pink-cta)' : 'var(--surface-subtle)',
                        color: selected ? '#FFFFFF' : 'var(--text-muted)',
                        border: `1.5px solid ${selected ? 'var(--pink-cta)' : 'var(--border-soft)'}`,
                      }}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Due Date */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <label
                  htmlFor="task-due-date"
                  className="text-sm font-medium inline-flex items-center gap-1.5"
                  style={{ color: 'var(--text-dark)' }}
                >
                  <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--pink-primary)' }} aria-hidden="true" />
                  <span>Due date</span>
                </label>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setDueDate(getTodayISO())}
                    className="font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--pink-primary)' }}
                  >
                    Today
                  </button>
                  <span style={{ color: 'var(--text-subtle)' }}>·</span>
                  <button
                    type="button"
                    onClick={() => setQuickDate(1)}
                    className="font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--pink-primary)' }}
                  >
                    Tomorrow
                  </button>
                  {dueDate && (
                    <>
                      <span style={{ color: 'var(--text-subtle)' }}>·</span>
                      <button
                        type="button"
                        onClick={() => setDueDate('')}
                        className="hover:underline cursor-pointer"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Clear
                      </button>
                    </>
                  )}
                </div>
              </div>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="pink-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label
              htmlFor="task-category"
              className="block text-sm font-medium"
              style={{ color: 'var(--text-dark)' }}
            >
              Category
            </label>
            <input
              id="task-category"
              type="text"
              maxLength={50}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
              }}
              placeholder="Choose below or type your own"
              className="pink-input w-full rounded-2xl px-4 py-2.5 text-sm"
            />
            <div className="flex flex-wrap gap-1.5">
              {suggestedCategories.map((cat) => {
                const active = category.trim().toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className="rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--surface-light)' : 'var(--surface-subtle)',
                      color: active ? 'var(--rose-deep)' : 'var(--text-muted)',
                      border: `1px solid ${active ? 'var(--pink-primary)' : 'var(--border-soft)'}`,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            {errors.category && (
              <p role="alert" className="text-xs font-medium" style={{ color: 'var(--overdue-text)' }}>
                {errors.category}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3">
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
              <span>{mode === 'edit' ? 'Save changes' : 'Add task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
