/**
 * Shared constants, validation helpers, and date formatters for PinkDo.
 */

export const PRIORITIES = [
  { value: 'low', label: 'Low', weight: 1 },
  { value: 'medium', label: 'Medium', weight: 2 },
  { value: 'high', label: 'High', weight: 3 },
];

export const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
};

export const DEFAULT_CATEGORIES = [
  'Personal',
  'Work',
  'Health',
  'Study',
  'Home',
  'Finance',
  'Creative',
];

export const CATEGORY_DOT_COLORS = {
  Personal: '#EC4899',
  Work: '#BE185D',
  Health: '#16A34A',
  Study: '#D97706',
  Home: '#E11D48',
  Finance: '#0F766E',
  Creative: '#F43F5E',
};

export const SORT_OPTIONS = [
  { value: 'manual', label: 'Custom order (Drag)' },
  { value: 'due_date', label: 'Due date (Earliest)' },
  { value: 'priority', label: 'Priority (High to Low)' },
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Evaluates password strength on a 0..4 scale with human-readable feedback.
 */
export function evaluatePasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', meetsMinimum: false };
  }

  let score = 0;
  const hasMinLen = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (hasMinLen) score += 1;
  if (hasLetter && hasNumber) score += 1;
  if (hasUpperAndLower || password.length >= 11) score += 1;
  if (hasSymbol || password.length >= 14) score += 1;

  const labels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  return {
    score,
    label: labels[score],
    meetsMinimum: hasMinLen && hasLetter && hasNumber,
    checks: {
      hasMinLen,
      hasLetter,
      hasNumber,
    },
  };
}

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether an incomplete task's due date is strictly before today (local time).
 */
export function isTaskOverdue(task) {
  if (!task?.due_date || task.completed) return false;
  return task.due_date < getTodayISO();
}

/**
 * Checks whether a due date matches today's local calendar date.
 */
export function isDueToday(dueDate) {
  if (!dueDate) return false;
  return dueDate === getTodayISO();
}

/**
 * Formats an ISO YYYY-MM-DD date string into a concise friendly label.
 */
export function formatDueDate(dueDate) {
  if (!dueDate) return null;

  const today = getTodayISO();
  const [y, m, d] = dueDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);

  if (dueDate === today) return 'Today';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;
  if (dueDate === tomorrow) return 'Tomorrow';

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  if (dueDate === yesterday) return 'Yesterday';

  const sameYear = y === new Date().getFullYear();
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

/**
 * Returns a contextual greeting based on the local time of day.
 */
export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Formats today's full readable date for the dashboard header.
 */
export function getFormattedToday() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Validates task fields on the client before sending to Supabase.
 */
export function validateTaskInput({ title, description, priority, category }) {
  const errors = {};
  const trimmedTitle = (title || '').trim();
  const trimmedCategory = (category || '').trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a task title.';
  } else if (trimmedTitle.length > 200) {
    errors.title = 'Task title must be 200 characters or fewer.';
  }

  if (description && description.length > 2000) {
    errors.description = 'Description must be 2,000 characters or fewer.';
  }

  if (!['low', 'medium', 'high'].includes(priority)) {
    errors.priority = 'Please select a valid priority.';
  }

  if (!trimmedCategory) {
    errors.category = 'Please choose or enter a category.';
  } else if (trimmedCategory.length > 50) {
    errors.category = 'Category must be 50 characters or fewer.';
  }

  return errors;
}
