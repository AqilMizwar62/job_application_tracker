import { MoonIcon, PlusIcon, SunIcon, TransferIcon } from './Icons.jsx';

export function Header({
  totalCount,
  theme,
  onToggleTheme,
  onOpenTransfer,
  onOpenAdd,
}) {
  return (
    <header
      className="border-b"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1
            className="font-editorial text-[1.65rem] font-semibold tracking-tight sm:text-[1.85rem]"
            style={{ color: 'var(--ink-primary)' }}
          >
            Job Tracker
          </h1>
          <span
            className="tabular-nums text-sm font-medium"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {totalCount} {totalCount === 1 ? 'application' : 'applications'} tracked
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenTransfer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded border px-3.5 py-2 text-sm font-medium transition-colors duration-120 hover:opacity-85 active:translate-y-px"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            <TransferIcon />
            <span>Import / Export</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded border px-3.5 py-2 text-sm font-medium transition-colors duration-120 hover:opacity-85 active:translate-y-px"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2 text-sm font-semibold transition-colors duration-120 active:translate-y-px"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <PlusIcon />
            <span>Add application</span>
          </button>
        </div>
      </div>
    </header>
  );
}
