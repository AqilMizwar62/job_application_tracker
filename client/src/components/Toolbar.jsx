import { STAGES } from '../constants/stages.js';
import { CloseIcon, KanbanIcon, SearchIcon, TableIcon } from './Icons.jsx';

export function Toolbar({
  viewMode,
  onChangeView,
  searchQuery,
  onSearchChange,
  stageFilter,
  onStageFilterChange,
  sortKey,
  sortDir,
  onSortChange,
  hasSamples,
  onClearSamples,
  visibleCount,
  totalCount,
}) {
  function handleTabKeyDown(e, current) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChangeView(current === 'kanban' ? 'table' : 'kanban');
    }
  }

  const sortValue = `${sortKey}:${sortDir}`;

  return (
    <section
      aria-label="Workspace controls"
      className="border-b"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-tray)',
      }}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Application view mode"
            className="inline-flex rounded border p-1"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <button
              type="button"
              role="tab"
              id="tab-kanban"
              aria-selected={viewMode === 'kanban'}
              aria-controls="panel-kanban"
              tabIndex={viewMode === 'kanban' ? 0 : -1}
              onClick={() => onChangeView('kanban')}
              onKeyDown={(e) => handleTabKeyDown(e, 'kanban')}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xs px-3 py-1.5 text-sm font-medium transition-colors duration-120"
              style={
                viewMode === 'kanban'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--ink-primary)',
                    }
              }
            >
              <KanbanIcon />
              <span>Kanban board</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-table"
              aria-selected={viewMode === 'table'}
              aria-controls="panel-table"
              tabIndex={viewMode === 'table' ? 0 : -1}
              onClick={() => onChangeView('table')}
              onKeyDown={(e) => handleTabKeyDown(e, 'table')}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xs px-3 py-1.5 text-sm font-medium transition-colors duration-120"
              style={
                viewMode === 'table'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--ink-primary)',
                    }
              }
            >
              <TableIcon />
              <span>Table view</span>
            </button>
          </div>

          {totalCount > 0 && (
            <span
              className="tabular-nums text-xs font-medium lg:hidden"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Showing {visibleCount} of {totalCount}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-end">
          <div className="min-w-0 lg:w-64">
            <label
              htmlFor="app-search"
              className="mb-1 block text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Search company, role, or notes
            </label>
            <div className="relative flex items-center">
              <span
                className="pointer-events-none absolute left-3"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <SearchIcon />
              </span>
              <input
                id="app-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter applications..."
                className="min-h-[44px] w-full pl-9 pr-10 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-1 inline-flex h-[38px] w-[38px] items-center justify-center rounded"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 lg:w-44">
            <label
              htmlFor="stage-filter"
              className="mb-1 block text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Stage filter
            </label>
            <select
              id="stage-filter"
              value={stageFilter}
              onChange={(e) => onStageFilterChange(e.target.value)}
              className="min-h-[44px] w-full px-3 text-sm"
            >
              <option value="all">All stages</option>
              {STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 lg:w-48">
            <label
              htmlFor="sort-order"
              className="mb-1 block text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Sort by
            </label>
            <select
              id="sort-order"
              value={sortValue}
              onChange={(e) => {
                const [nextKey, nextDir] = e.target.value.split(':');
                onSortChange(nextKey, nextDir);
              }}
              className="min-h-[44px] w-full px-3 text-sm"
            >
              <option value="updatedAt:desc">Recently updated</option>
              <option value="appliedDate:desc">Applied date (newest)</option>
              <option value="appliedDate:asc">Applied date (oldest)</option>
              <option value="company:asc">Company (A to Z)</option>
              <option value="stage:asc">Pipeline stage</option>
            </select>
          </div>
        </div>
      </div>

      {hasSamples && (
        <div
          className="border-t px-4 py-2 sm:px-6"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 text-xs">
            <span style={{ color: 'var(--ink-secondary)' }}>
              Sample template entries are active. They are labeled [Sample] so you can clear them anytime.
            </span>
            <button
              type="button"
              onClick={onClearSamples}
              className="min-h-[36px] rounded border px-2.5 py-1 font-medium"
              style={{
                borderColor: 'var(--border-control)',
                color: 'var(--ink-primary)',
                backgroundColor: 'var(--bg-canvas)',
              }}
            >
              Clear sample entries
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
