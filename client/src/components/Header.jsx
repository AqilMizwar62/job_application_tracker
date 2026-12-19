import { MoonIcon, PlusIcon, SunIcon, TransferIcon } from './Icons.jsx';

export function Header({
  totalCount,
  theme,
  onToggleTheme,
  onOpenTransfer,
  onOpenAdd,
}) {
  return (
    <header style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pt-6 pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1
            className="font-editorial text-[1.75rem] font-semibold tracking-tight sm:text-[2rem]"
            style={{ color: 'var(--ink-primary)' }}
          >
            Job Tracker
          </h1>
          <span
            className="tabular-nums text-sm"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {totalCount} {totalCount === 1 ? 'role' : 'roles'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTransfer}
            className="btn-ghost inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-sm font-medium"
          >
            <TransferIcon />
            <span>Import / Export</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="btn-ghost inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-sm font-medium"
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="btn-primary inline-flex min-h-[42px] items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            <PlusIcon />
            <span>Add application</span>
          </button>
        </div>
      </div>
    </header>
  );
}
