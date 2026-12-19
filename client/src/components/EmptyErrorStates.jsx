import { AlertIcon, PlusIcon, UploadIcon } from './Icons.jsx';

export function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto my-12 max-w-md rounded-2xl p-8 text-center"
      style={{ backgroundColor: 'var(--bg-lane)' }}
    >
      <p className="text-base font-medium" style={{ color: 'var(--ink-primary)' }}>
        Loading applications from MySQL...
      </p>
      <p className="mt-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Connecting to the Express.js API server.
      </p>
    </div>
  );
}

export function ApiErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="app-card mx-auto my-10 max-w-xl rounded-2xl p-6"
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: 'var(--stage-rejected-bg)',
            color: 'var(--stage-rejected-ink)',
          }}
        >
          <AlertIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            className="font-editorial text-2xl font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Could not connect to database API
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {message}
          </p>
          <ul
            className="mt-3 list-disc space-y-1 pl-4 text-xs"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <li>Make sure MySQL Server is running on localhost:3306.</li>
            <li>Check DB_USER and DB_PASSWORD inside server/.env.</li>
            <li>Run npm run dev from the project root to start both Express.js and React.js.</li>
          </ul>
          <div className="mt-5">
            <button
              type="button"
              onClick={onRetry}
              className="btn-primary inline-flex min-h-[42px] items-center px-4 py-2 text-sm font-semibold"
            >
              Retry connection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FirstRunEmptyState({
  onAddFirst,
  onOpenImport,
  onLoadSamples,
  isBusy = false,
}) {
  return (
    <div
      className="mx-auto my-10 max-w-2xl rounded-2xl p-8 sm:my-14 sm:p-10"
      style={{ backgroundColor: 'var(--bg-lane)' }}
    >
      <h2
        className="font-editorial text-2xl font-semibold sm:text-3xl"
        style={{ color: 'var(--ink-primary)' }}
      >
        Start your application ledger
      </h2>
      <p className="mt-3 max-w-prose text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
        No applications are stored yet. Entries are saved in your MySQL database through the Express.js API, and you can export or import JSON and CSV files anytime.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={onAddFirst}
          className="btn-primary inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
        >
          <PlusIcon />
          <span>Add your first application</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onOpenImport}
          className="btn-soft inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          <UploadIcon />
          <span>Import JSON or CSV</span>
        </button>
      </div>

      <div
        className="mt-6 border-t pt-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
          Want to preview the board and table layout before adding real roles?
        </p>
        <button
          type="button"
          disabled={isBusy}
          onClick={onLoadSamples}
          className="btn-ghost mt-2 inline-flex min-h-[40px] items-center px-3 py-2 text-xs font-medium disabled:opacity-50"
        >
          Load sample template (5 labeled examples)
        </button>
      </div>
    </div>
  );
}

export function FilteredEmptyState({ onResetFilters }) {
  return (
    <div
      className="mx-auto my-10 max-w-lg rounded-2xl p-8 text-center"
      style={{ backgroundColor: 'var(--bg-lane)' }}
    >
      <h2
        className="font-editorial text-2xl font-semibold"
        style={{ color: 'var(--ink-primary)' }}
      >
        No matching applications
      </h2>
      <p className="mt-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Your current search query or stage filter matched zero saved entries.
      </p>
      <button
        type="button"
        onClick={onResetFilters}
        className="btn-soft mt-5 inline-flex min-h-[42px] items-center px-4 py-2 text-sm font-medium"
      >
        Reset filters
      </button>
    </div>
  );
}
