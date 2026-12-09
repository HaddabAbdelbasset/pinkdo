import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_DOT_COLORS,
  formatDueDate,
  isDueToday,
  isTaskOverdue,
} from '../lib/constants';

const PRIORITY_STYLES = {
  high: {
    label: 'High',
    bg: 'var(--priority-high-bg)',
    text: 'var(--priority-high-text)',
    bar: 'var(--priority-high-bar)',
  },
  medium: {
    label: 'Medium',
    bg: 'var(--priority-med-bg)',
    text: 'var(--priority-med-text)',
    bar: 'var(--priority-med-bar)',
  },
  low: {
    label: 'Low',
    bg: 'var(--priority-low-bg)',
    text: 'var(--priority-low-text)',
    bar: 'var(--priority-low-bar)',
  },
};

/**
 * Individual tactile task row with drag-and-drop support, animated SVG checkmark,
 * overdue highlighting, expandable notes, and edit/delete controls.
 */
export function TaskItem({ task, onToggle, onEdit, onDelete, isDragDisabled = false }) {
  const [expanded, setExpanded] = useState(false);
  const [justChecked, setJustChecked] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: isDragDisabled });

  const overdue = isTaskOverdue(task);
  const dueToday = !task.completed && isDueToday(task.due_date);
  const dueDateLabel = formatDueDate(task.due_date);
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
  const categoryDot = CATEGORY_DOT_COLORS[task.category] || 'var(--pink-primary)';
  const hasLongDescription = Boolean(task.description && task.description.length > 110);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : 'auto',
    backgroundColor: overdue ? 'var(--overdue-bg)' : 'var(--surface-card)',
    border: `1px solid ${overdue ? 'var(--overdue-border)' : 'var(--border-soft)'}`,
    boxShadow: isDragging ? 'var(--shadow-elevated)' : 'var(--shadow-card)',
    opacity: isDragging ? 0.94 : 1,
  };

  const handleToggle = () => {
    if (!task.completed) {
      setJustChecked(true);
      window.setTimeout(() => setJustChecked(false), 320);
    }
    onToggle(task.id);
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="group relative rounded-2xl overflow-hidden transition-all duration-150 animate-task-enter hover:border-[var(--border-strong)]"
      aria-label={`Task: ${task.title}`}
    >
      {/* Left priority accent strip */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 bottom-0 w-1 transition-opacity"
        style={{
          backgroundColor: overdue ? 'var(--priority-high-bar)' : priorityStyle.bar,
          opacity: task.completed ? 0.3 : 1,
        }}
      />

      <div className="flex items-start gap-2.5 sm:gap-3.5 pl-3.5 sm:pl-4 pr-3 sm:pr-4 py-3.5 sm:py-4">
        {/* Drag Handle (pointer, touch & keyboard accessible) */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder task: ${task.title}`}
          title="Drag to reorder"
          className="mt-0.5 p-2 sm:p-1 -ml-1.5 sm:-ml-1 rounded-xl touch-none cursor-grab active:cursor-grabbing opacity-65 sm:opacity-35 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shrink-0"
          style={{ color: 'var(--text-subtle)' }}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        {/* Animated Custom Checkbox (generous touch target on mobile) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={task.completed ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
          onClick={handleToggle}
          className={`mt-0.5 w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-95 ${
            justChecked ? 'animate-check-pop' : ''
          }`}
          style={{
            backgroundColor: task.completed ? 'var(--pink-primary)' : 'transparent',
            border: `2px solid ${task.completed ? 'var(--pink-primary)' : 'var(--border-strong)'}`,
          }}
        >
          {task.completed && (
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <path
                d="M4.5 10.5L8.2 14.2L15.5 6.5"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          )}
        </button>

        {/* Task Content */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3
              className="font-sans text-sm sm:text-[15px] font-semibold leading-snug break-words transition-all"
              style={{
                color: task.completed ? 'var(--text-subtle)' : 'var(--text-dark)',
                textDecoration: task.completed ? 'line-through' : 'none',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {task.title}
            </h3>

            {/* Actions (generous touch targets on mobile, subtle reveal on desktop hover/focus) */}
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 sm:opacity-75 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                title="Edit task"
                className="p-2 sm:p-1.5 rounded-xl transition-colors cursor-pointer hover:bg-[var(--surface-light)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <Pencil className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete "${task.title}"`}
                title="Delete task"
                className="p-2 sm:p-1.5 rounded-xl transition-colors cursor-pointer hover:bg-[var(--overdue-bg)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>

          {/* Optional Description */}
          {task.description && (
            <div>
              <p
                className={`text-xs sm:text-[13px] leading-relaxed break-words ${
                  !expanded && hasLongDescription ? 'line-clamp-2' : ''
                }`}
                style={{
                  color: task.completed ? 'var(--text-subtle)' : 'var(--text-muted)',
                }}
              >
                {task.description}
              </p>
              {hasLongDescription && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                  style={{ color: 'var(--pink-primary)' }}
                >
                  {expanded ? (
                    <>
                      <span>Show less</span>
                      <ChevronUp className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      <span>Read more</span>
                      <ChevronDown className="w-3 h-3" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Metadata Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {/* Priority Pill */}
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: priorityStyle.bg,
                color: priorityStyle.text,
              }}
            >
              {priorityStyle.label}
            </span>

            {/* Category Chip */}
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: categoryDot }}
                aria-hidden="true"
              />
              {task.category}
            </span>

            {/* Due Date / Overdue Badge */}
            {dueDateLabel && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: overdue
                    ? 'var(--priority-high-bg)'
                    : dueToday
                      ? 'var(--surface-light)'
                      : 'transparent',
                  color: overdue
                    ? 'var(--overdue-text)'
                    : dueToday
                      ? 'var(--rose-deep)'
                      : 'var(--text-subtle)',
                }}
              >
                {overdue ? (
                  <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>{overdue ? `Overdue · ${dueDateLabel}` : dueDateLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
