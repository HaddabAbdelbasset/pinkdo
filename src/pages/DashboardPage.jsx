import { useCallback, useMemo, useRef, useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  AlertCircle,
  KeyRound,
  Loader2,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import {
  DEFAULT_CATEGORIES,
  getFormattedToday,
  getTimeGreeting,
  isTaskOverdue,
  PRIORITY_WEIGHT,
} from '../lib/constants';
import { BrandLogo } from '../components/BrandLogo';
import { Sidebar } from '../components/Sidebar';
import { ProgressCard } from '../components/ProgressCard';
import { TaskToolbar } from '../components/TaskToolbar';
import { TaskItem } from '../components/TaskItem';
import { TaskModal } from '../components/TaskModal';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { LoveSignature } from '../components/LoveSignature';
import { Toast } from '../components/Toast';

export function DashboardPage() {
  const { user, displayName, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const {
    tasks,
    loading,
    error,
    fetchTasks,
    addTask,
    updateTask,
    toggleTask,
    toggleSubtask,
    addSubtask,
    deleteTask,
    reorderTasks,
  } = useTasks();

  // Filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | completed
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState('all'); // all | low | medium | high
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('manual'); // manual | due_date | priority

  // Quick-add state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState('medium');
  const [quickAdding, setQuickAdding] = useState(false);

  // Modals, mobile menu & feedback state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Drag & drop sensors (mouse, touch on mobile, and keyboard)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Aggregate counts for ProgressCard and Sidebar
  const stats = useMemo(() => {
    const total = tasks.length;
    let completed = 0;
    let overdue = 0;
    let highPriorityActive = 0;

    for (const t of tasks) {
      if (t.completed) {
        completed += 1;
      } else {
        if (isTaskOverdue(t)) overdue += 1;
        if (t.priority === 'high') highPriorityActive += 1;
      }
    }

    return {
      total,
      completed,
      active: total - completed,
      overdue,
      highPriorityActive,
    };
  }, [tasks]);

  // Distinct categories combining defaults and any custom user categories
  const categoryBreakdown = useMemo(() => {
    const countsMap = new Map();
    for (const defaultCat of DEFAULT_CATEGORIES) {
      countsMap.set(defaultCat, 0);
    }
    for (const task of tasks) {
      const cat = task.category || 'Personal';
      countsMap.set(cat, (countsMap.get(cat) || 0) + 1);
    }
    return Array.from(countsMap.entries())
      .map(([name, count]) => ({ name, count }))
      .filter((c) => c.count > 0 || DEFAULT_CATEGORIES.slice(0, 5).includes(c.name));
  }, [tasks]);

  const allCategoryNames = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    for (const t of tasks) {
      if (t.category) set.add(t.category);
    }
    return Array.from(set);
  }, [tasks]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    overdueOnly ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setOverdueOnly(false);
    setPriorityFilter('all');
    setCategoryFilter('all');
  };

  // Filtered and sorted tasks to display
  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (overdueOnly && !isTaskOverdue(task)) return false;
      if (!overdueOnly) {
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
      }
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (q) {
        const stepsText = Array.isArray(task.subtasks)
          ? task.subtasks.map((s) => s.title).join(' ')
          : '';
        const haystack = `${task.title} ${task.description || ''} ${task.category || ''} ${stepsText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'due_date') {
      return [...filtered].sort((a, b) => {
        if (!a.due_date && !b.due_date) return a.position - b.position;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        if (a.due_date !== b.due_date) return a.due_date.localeCompare(b.due_date);
        return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      });
    }

    if (sortBy === 'priority') {
      return [...filtered].sort((a, b) => {
        const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (diff !== 0) return diff;
        if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
        if (a.due_date) return -1;
        if (b.due_date) return 1;
        return a.position - b.position;
      });
    }

    return filtered;
  }, [tasks, searchQuery, statusFilter, overdueOnly, priorityFilter, categoryFilter, sortBy]);

  // Handlers
  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed || quickAdding) return;

    setQuickAdding(true);
    const { error: addErr } = await addTask({
      title: trimmed,
      priority: quickPriority,
      category: categoryFilter !== 'all' ? categoryFilter : 'Personal',
    });
    setQuickAdding(false);

    if (addErr) {
      showToast(addErr, 'error');
      return;
    }

    setQuickTitle('');
    showToast('Task added to your list.');
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      const res = await updateTask(editingTask.id, payload);
      if (!res.error) showToast('Task updated.');
      return res;
    }
    const res = await addTask(payload);
    if (!res.error) showToast('New task created.');
    return res;
  };

  const handleToggleTask = async (taskId) => {
    const res = await toggleTask(taskId);
    if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleToggleSubtask = async (taskId, subtaskId) => {
    const res = await toggleSubtask(taskId, subtaskId);
    if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleAddSubtask = async (taskId, stepTitle) => {
    const res = await addSubtask(taskId, stepTitle);
    if (res.error) {
      showToast(res.error, 'error');
    }
    return res;
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleteBusy(true);
    const res = await deleteTask(deletingTask.id);
    setDeleteBusy(false);

    if (res.error) {
      showToast(res.error, 'error');
      return;
    }

    setDeletingTask(null);
    showToast('Task deleted.');
  };

  /**
   * Handles drag-and-drop reorder across both full and filtered views.
   * If currently sorted by due date or priority, switches cleanly to manual order
   * using the new visual sequence.
   */
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldVisibleIndex = visibleTasks.findIndex((t) => t.id === active.id);
    const newVisibleIndex = visibleTasks.findIndex((t) => t.id === over.id);
    if (oldVisibleIndex === -1 || newVisibleIndex === -1) return;

    const reorderedVisible = arrayMove(visibleTasks, oldVisibleIndex, newVisibleIndex);

    // Map visible slots back into the full tasks list so hidden/filtered tasks keep their relative slots
    const visibleIdSet = new Set(visibleTasks.map((t) => t.id));
    let visibleCursor = 0;
    const baseFullOrder =
      sortBy === 'manual'
        ? tasks
        : [...visibleTasks, ...tasks.filter((t) => !visibleIdSet.has(t.id))];

    const nextFullTasks = baseFullOrder.map((task) => {
      if (visibleIdSet.has(task.id)) {
        const replacement = reorderedVisible[visibleCursor];
        visibleCursor += 1;
        return replacement;
      }
      return task;
    });

    if (sortBy !== 'manual') {
      setSortBy('manual');
    }

    const { error: reorderErr } = await reorderTasks(nextFullTasks);
    if (reorderErr) {
      showToast(reorderErr, 'error');
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    const { error: outErr } = await signOut();
    setSigningOut(false);
    if (outErr) {
      showToast(outErr, 'error');
    }
  };

  const firstName = displayName.split(/\s+/)[0];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: 'var(--bg-soft)' }}
    >
      {/* Navigation Sidebar / Mobile Drawer */}
      <Sidebar
        user={user}
        displayName={displayName}
        onSignOut={handleSignOut}
        signingOut={signingOut}
        onOpenChangePassword={() => setPasswordModalOpen(true)}
        statusFilter={statusFilter}
        onSelectStatus={setStatusFilter}
        overdueOnly={overdueOnly}
        onSelectOverdue={setOverdueOnly}
        categoryFilter={categoryFilter}
        onSelectCategory={setCategoryFilter}
        categories={categoryBreakdown}
        counts={stats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Mobile / Tablet Top Header */}
        <header
          className="sticky top-0 z-30 lg:hidden flex items-center justify-between gap-2 px-3.5 sm:px-6 py-3 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-card) 90%, transparent)',
            borderBottom: '1px solid var(--border-soft)',
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2.5 -ml-1 rounded-xl cursor-pointer active:scale-95 transition-transform"
              style={{ color: 'var(--text-dark)' }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo size="sm" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="p-2.5 rounded-xl cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--rose-deep)',
              }}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              aria-label="Change password"
              title="Change password"
              className="p-2.5 rounded-xl cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                color: 'var(--rose-deep)',
              }}
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="hidden sm:inline-flex pink-btn-primary items-center gap-1.5 rounded-full px-4 py-2 text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-7 lg:px-10 py-6 sm:py-9 space-y-6">
          {/* Editorial Greeting Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--pink-primary)' }}
              >
                {getFormattedToday()}
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl font-semibold mt-1 leading-tight"
                style={{ color: 'var(--text-dark)' }}
              >
                {getTimeGreeting()}, {firstName}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="hidden lg:inline-flex pink-btn-primary items-center gap-2 rounded-2xl px-5 py-3 text-sm cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>New task</span>
            </button>
          </div>

          {/* Progress Card */}
          <ProgressCard
            total={stats.total}
            completed={stats.completed}
            overdue={stats.overdue}
            highPriorityActive={stats.highPriorityActive}
            onClickOverdue={() => {
              setOverdueOnly(true);
              setStatusFilter('active');
            }}
          />

          {/* Quick-Add Composer */}
          <form
            onSubmit={handleQuickAdd}
            className="pink-card rounded-2xl p-2.5 sm:p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            aria-label="Quick add task"
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-0 px-1.5">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--surface-light)', color: 'var(--pink-primary)' }}
                aria-hidden="true"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
              <label htmlFor="quick-add-input" className="sr-only">
                Quick add a task title
              </label>
              <input
                id="quick-add-input"
                type="text"
                maxLength={200}
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Quick add a task and press Enter…"
                disabled={quickAdding}
                className="w-full bg-transparent text-sm py-1.5 focus:outline-none"
                style={{ color: 'var(--text-dark)' }}
              />
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0">
              <label htmlFor="quick-priority" className="sr-only">
                Quick task priority
              </label>
              <select
                id="quick-priority"
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value)}
                disabled={quickAdding}
                className="pink-input rounded-xl px-2.5 py-2 text-xs cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              <button
                type="button"
                onClick={handleOpenCreateModal}
                title="Add task with full details"
                aria-label="Add task with full details"
                className="pink-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Details</span>
              </button>

              <button
                type="submit"
                disabled={!quickTitle.trim() || quickAdding}
                className="pink-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs cursor-pointer"
              >
                {quickAdding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <span>Add</span>
                )}
              </button>
            </div>
          </form>

          {/* Search, Filter & Sort Toolbar */}
          <TaskToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            overdueOnly={overdueOnly}
            onClearOverdue={() => setOverdueOnly(false)}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            categoryOptions={allCategoryNames}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />

          {/* Active Overdue Filter Banner */}
          {overdueOnly && (
            <div
              className="flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-medium"
              style={{
                backgroundColor: 'var(--overdue-bg)',
                color: 'var(--overdue-text)',
                border: '1px solid var(--overdue-border)',
              }}
            >
              <span>Showing overdue tasks that need attention.</span>
              <button
                type="button"
                onClick={() => {
                  setOverdueOnly(false);
                  setStatusFilter('all');
                }}
                className="underline font-semibold cursor-pointer shrink-0"
              >
                Show all
              </button>
            </div>
          )}

          {/* Fetch Error State */}
          {error && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4"
              style={{
                backgroundColor: 'var(--overdue-bg)',
                color: 'var(--overdue-text)',
                border: '1px solid var(--overdue-border)',
              }}
            >
              <div className="flex items-start gap-2.5 text-sm font-medium">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchTasks}
                className="pink-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Task List */}
          <section aria-label="Task list" className="space-y-3 pb-4">
            {loading ? (
              <div className="space-y-3" aria-busy="true" aria-label="Loading tasks">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="pink-card rounded-2xl p-4 animate-pulse flex items-center gap-3.5"
                  >
                    <div
                      className="w-6 h-6 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--surface-light)' }}
                    />
                    <div className="flex-1 space-y-2">
                      <div
                        className="h-4 rounded-full w-2/3"
                        style={{ backgroundColor: 'var(--surface-light)' }}
                      />
                      <div
                        className="h-3 rounded-full w-1/3"
                        style={{ backgroundColor: 'var(--surface-subtle)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : visibleTasks.length === 0 ? (
              <EmptyState
                hasTasks={tasks.length > 0}
                onCreateTask={handleOpenCreateModal}
                onResetFilters={resetFilters}
              />
            ) : (
              <>
                <div className="flex items-center justify-between px-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
                  <span>
                    Showing <strong style={{ color: 'var(--text-dark)' }}>{visibleTasks.length}</strong>{' '}
                    {visibleTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                  <span>
                    {sortBy === 'manual'
                      ? 'Drag handle to reorder'
                      : `Sorted by ${sortBy === 'due_date' ? 'due date' : 'priority'} · Drag to customize order`}
                  </span>
                </div>

                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={visibleTasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2.5">
                      {visibleTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onToggle={handleToggleTask}
                          onToggleSubtask={handleToggleSubtask}
                          onAddSubtask={handleAddSubtask}
                          onEdit={handleOpenEditModal}
                          onDelete={setDeletingTask}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </>
            )}
          </section>

          {/* Signature Footer (extra bottom clearance on mobile for lifted FAB + Netlify badge) */}
          <footer className="pt-2 pb-36 sm:pb-8">
            <LoveSignature variant="pill" />
          </footer>
        </main>
      </div>

      {/* Mobile Thumb-Friendly Floating Action Button (lifted clear of Netlify's bottom-right badge) */}
      <button
        type="button"
        onClick={handleOpenCreateModal}
        aria-label="Create new task"
        className="sm:hidden fixed right-4 z-40 pink-btn-primary w-14 h-14 rounded-full flex items-center justify-center shadow-xl cursor-pointer"
        style={{ bottom: 'max(5.25rem, calc(env(safe-area-inset-bottom) + 4.75rem))' }}
      >
        <Plus className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
      </button>

      {/* Add / Edit Task Modal */}
      <TaskModal
        open={modalOpen}
        mode={editingTask ? 'edit' : 'create'}
        initialTask={editingTask}
        existingCategories={allCategoryNames}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      {/* In-App Change Password Modal */}
      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        onSuccess={() => showToast('Password updated successfully.')}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deletingTask)}
        title="Delete this task?"
        message={
          deletingTask
            ? `“${deletingTask.title}” will be permanently removed from your list.`
            : ''
        }
        confirmLabel="Delete task"
        loading={deleteBusy}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
