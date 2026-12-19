import { AlertIcon, PlusIcon, UploadIcon } from './Icons.jsx';

export function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto my-12 max-w-lg rounded border p-8 text-center"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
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
      className="mx-auto my-10 max-w-xl rounded border p-6"
      style={{
        borderColor: 'var(--stage-rejected-ink)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0" style={{ color: 'var(--stage-rejected-ink)' }}>
          <AlertIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            className="font-editorial text-xl font-semibold"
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
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <span>Retry connection</span>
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
      className="mx-auto my-8 max-w-2xl rounded border p-6 sm:my-12 sm:p-10"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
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

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={isBusy}
          onClick={onAddFirst}
          className="inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
          }}
        >
          <PlusIcon />
          <span>Add your first application</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onOpenImport}
          className="inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2.5 text-sm font-medium disabled:opacity-50"
          style={{
            borderColor: 'var(--border-control)',
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--ink-primary)',
          }}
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
          Want to preview the Kanban board and table layout before adding real roles?
        </p>
        <button
          type="button"
          disabled={isBusy}
          onClick={onLoadSamples}
          className="mt-2 inline-flex min-h-[44px] items-center rounded border px-3.5 py-2 text-xs font-medium disabled:opacity-50"
          style={{
            borderColor: 'var(--border-control)',
            backgroundColor: 'transparent',
            color: 'var(--ink-primary)',
          }}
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
      className="mx-auto my-8 max-w-lg rounded border p-8 text-center"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <h2
        className="font-editorial text-xl font-semibold"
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
        className="mt-5 inline-flex min-h-[44px] items-center rounded border px-4 py-2 text-sm font-medium"
        style={{
          borderColor: 'var(--border-control)',
          backgroundColor: 'var(--bg-canvas)',
          color: 'var(--ink-primary)',
        }}
      >
        Reset filters
      </button>
    </div>
  );
}
