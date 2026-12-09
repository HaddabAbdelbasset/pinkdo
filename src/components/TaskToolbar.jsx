import { ArrowUpDown, Filter, RotateCcw, Search, X } from 'lucide-react';
import { PRIORITIES, SORT_OPTIONS } from '../lib/constants';

/**
 * Search, status filter tabs, priority & category dropdowns, and sort selector.
 */
export function TaskToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  overdueOnly,
  onClearOverdue,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  categoryOptions,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}) {
  const statusTabs = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <section aria-label="Filter and sort tasks" className="space-y-3">
      {/* Row 1: Search bar + Status segmented tabs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <input
            id="task-search"
            name="search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title, note, or category…"
            aria-label="Search tasks"
            className="pink-input w-full rounded-2xl pl-10 pr-9 py-2.5 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Segmented Control (full-width 3-col on mobile for easy thumb tapping) */}
        <div
          role="tablist"
          aria-label="Filter by completion status"
          className="grid grid-cols-3 sm:inline-flex rounded-2xl p-1 shrink-0 w-full sm:w-auto"
          style={{
            backgroundColor: 'var(--surface-light)',
            border: '1px solid var(--border-soft)',
          }}
        >
          {statusTabs.map((tab) => {
            const selected = !overdueOnly && statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  onClearOverdue();
                  onStatusChange(tab.value);
                }}
                className="min-h-[38px] sm:min-h-0 px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer text-center"
                style={{
                  backgroundColor: selected ? 'var(--surface-card)' : 'transparent',
                  color: selected ? 'var(--rose-deep)' : 'var(--text-muted)',
                  boxShadow: selected ? 'var(--shadow-card)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Priority, Category, Sort & Reset (tidy 2-col grid on mobile, inline flex on sm+) */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
        <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium mr-0.5" style={{ color: 'var(--text-subtle)' }}>
          <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Filter:</span>
        </div>

        <label className="sr-only" htmlFor="filter-priority">
          Filter by priority
        </label>
        <select
          id="filter-priority"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          className="pink-input w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-xl px-3 py-2 text-xs sm:text-sm cursor-pointer"
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label} priority
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-category">
          Filter by category
        </label>
        <select
          id="filter-category"
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="pink-input w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-xl px-3 py-2 text-xs sm:text-sm cursor-pointer"
        >
          <option value="all">All categories</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="col-span-2 sm:col-span-1 flex items-center gap-2 sm:ml-auto">
          <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-subtle)' }} aria-hidden="true" />
            <label className="sr-only" htmlFor="sort-tasks">
              Sort tasks
            </label>
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="pink-input w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-xl px-3 py-2 text-xs sm:text-sm cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--surface-light)',
                color: 'var(--rose-deep)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
