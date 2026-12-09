import {
  CheckCircle2,
  Circle,
  Clock,
  Inbox,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  Tag,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LoveSignature } from './LoveSignature';
import { CATEGORY_DOT_COLORS } from '../lib/constants';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Responsive sidebar navigation (persistent on desktop >= 1024px, slide-over drawer on mobile/tablet).
 */
export function Sidebar({
  user,
  displayName,
  onSignOut,
  signingOut,
  onOpenChangePassword,
  statusFilter,
  onSelectStatus,
  overdueOnly,
  onSelectOverdue,
  categoryFilter,
  onSelectCategory,
  categories,
  counts,
  mobileOpen,
  onCloseMobile,
}) {
  const { isDark, toggleTheme } = useTheme();

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'P';

  const navItems = [
    {
      id: 'all',
      label: 'All tasks',
      icon: Inbox,
      count: counts.total,
      active: !overdueOnly && statusFilter === 'all',
      onClick: () => {
        onSelectOverdue(false);
        onSelectStatus('all');
        onCloseMobile();
      },
    },
    {
      id: 'active',
      label: 'Active',
      icon: Circle,
      count: counts.active,
      active: !overdueOnly && statusFilter === 'active',
      onClick: () => {
        onSelectOverdue(false);
        onSelectStatus('active');
        onCloseMobile();
      },
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: CheckCircle2,
      count: counts.completed,
      active: !overdueOnly && statusFilter === 'completed',
      onClick: () => {
        onSelectOverdue(false);
        onSelectStatus('completed');
        onCloseMobile();
      },
    },
    {
      id: 'overdue',
      label: 'Overdue',
      icon: Clock,
      count: counts.overdue,
      alert: counts.overdue > 0,
      active: overdueOnly,
      onClick: () => {
        onSelectOverdue(true);
        onSelectStatus('active');
        onCloseMobile();
      },
    },
  ];

  const sidebarContent = (
    <div
      className="flex h-full flex-col justify-between p-5"
      style={{
        backgroundColor: 'var(--surface-card)',
        borderRight: '1px solid var(--border-soft)',
      }}
    >
      <div className="space-y-7 overflow-y-auto pr-1">
        {/* Brand + Mobile Close */}
        <div className="flex items-center justify-between">
          <BrandLogo size="md" />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 rounded-xl transition-colors cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Smart Views */}
        <nav aria-label="Task views" className="space-y-1">
          <p
            className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-subtle)' }}
          >
            Views
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                className="w-full flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: item.active ? 'var(--surface-light)' : 'transparent',
                  color: item.active
                    ? 'var(--rose-deep)'
                    : item.alert
                      ? 'var(--overdue-text)'
                      : 'var(--text-dark)',
                }}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon
                    className="w-4 h-4 shrink-0"
                    style={{
                      color: item.active
                        ? 'var(--pink-primary)'
                        : item.alert
                          ? 'var(--overdue-text)'
                          : 'var(--text-muted)',
                    }}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full min-w-[24px] text-center"
                  style={{
                    backgroundColor: item.alert
                      ? 'var(--overdue-bg)'
                      : item.active
                        ? 'var(--surface-card)'
                        : 'var(--surface-subtle)',
                    color: item.alert ? 'var(--overdue-text)' : 'var(--text-muted)',
                  }}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Categories */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-3 mb-2">
            <p
              className="text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
              style={{ color: 'var(--text-subtle)' }}
            >
              <Tag className="w-3 h-3" aria-hidden="true" />
              <span>Categories</span>
            </p>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="text-[11px] font-semibold cursor-pointer hover:underline"
                style={{ color: 'var(--pink-primary)' }}
              >
                Clear
              </button>
            )}
          </div>

          <div className="space-y-0.5">
            {categories.map((cat) => {
              const isSelected = categoryFilter === cat.name;
              const dotColor = CATEGORY_DOT_COLORS[cat.name] || 'var(--pink-primary)';
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    onSelectCategory(isSelected ? 'all' : cat.name);
                    onCloseMobile();
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--surface-light)' : 'transparent',
                    color: isSelected ? 'var(--rose-deep)' : 'var(--text-muted)',
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Theme Toggle + Change Password + User Profile + Logout */}
      <div
        className="pt-4 mt-4 space-y-2.5 safe-bottom"
        style={{ borderTop: '1px solid var(--border-soft)' }}
      >
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-full min-h-[44px] flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              color: 'var(--text-dark)',
              border: '1px solid var(--border-soft)',
            }}
          >
            <span className="inline-flex items-center gap-2.5">
              {isDark ? (
                <Sun className="w-4 h-4" style={{ color: 'var(--pink-primary)' }} />
              ) : (
                <Moon className="w-4 h-4" style={{ color: 'var(--pink-primary)' }} />
              )}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </span>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-light)', color: 'var(--rose-deep)' }}
            >
              {isDark ? 'Dark' : 'Light'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenChangePassword();
            }}
            className="w-full min-h-[44px] flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              color: 'var(--text-dark)',
              border: '1px solid var(--border-soft)',
            }}
          >
            <span className="inline-flex items-center gap-2.5">
              <KeyRound className="w-4 h-4" style={{ color: 'var(--pink-primary)' }} aria-hidden="true" />
              <span>Change password</span>
            </span>
          </button>
        </div>

        {/* User badge + Logout */}
        <div
          className="flex items-center gap-3 rounded-2xl p-2.5"
          style={{ backgroundColor: 'var(--surface-subtle)' }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{
              background: 'linear-gradient(135deg, #EC4899 0%, #9D174D 100%)',
            }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="text-sm font-semibold truncate leading-tight"
              style={{ color: 'var(--text-dark)' }}
            >
              {displayName}
            </p>
            <p
              className="text-[11px] truncate leading-tight mt-0.5"
              style={{ color: 'var(--text-subtle)' }}
            >
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            aria-label="Log out"
            title="Log out"
            className="p-2.5 rounded-xl transition-colors cursor-pointer shrink-0 hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--surface-light)',
              color: 'var(--rose-deep)',
            }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-1 text-center">
          <LoveSignature variant="subtle" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-72 xl:w-[296px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[285px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
