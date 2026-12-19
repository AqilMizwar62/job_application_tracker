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
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3.5 px-4 pt-2 pb-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Application view mode"
            className="inline-flex rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-lane)' }}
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
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150"
              style={
                viewMode === 'kanban'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--ink-secondary)',
                    }
              }
            >
              <KanbanIcon />
              <span>Board</span>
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
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150"
              style={
                viewMode === 'table'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--ink-secondary)',
                    }
              }
            >
              <TableIcon />
              <span>Table</span>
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

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-end">
          <div className="min-w-0 lg:w-64">
            <label
              htmlFor="app-search"
              className="mb-1 block px-1 text-[11px] font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Search
            </label>
            <div className="relative flex items-center">
              <span
                className="pointer-events-none absolute left-3.5"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <SearchIcon />
              </span>
              <input
                id="app-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Company, role, or notes..."
                className="field-soft min-h-[42px] w-full pl-10 pr-10 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="btn-ghost absolute right-1 inline-flex h-[34px] w-[34px] items-center justify-center"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 lg:w-40">
            <label
              htmlFor="stage-filter"
              className="mb-1 block px-1 text-[11px] font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Stage
            </label>
            <select
              id="stage-filter"
              value={stageFilter}
              onChange={(e) => onStageFilterChange(e.target.value)}
              className="field-soft min-h-[42px] w-full px-3 text-sm"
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
              className="mb-1 block px-1 text-[11px] font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Sort
            </label>
            <select
              id="sort-order"
              value={sortValue}
              onChange={(e) => {
                const [nextKey, nextDir] = e.target.value.split(':');
                onSortChange(nextKey, nextDir);
              }}
              className="field-soft min-h-[42px] w-full px-3 text-sm"
            >
              <option value="updatedAt:desc">Recently updated</option>
              <option value="appliedDate:desc">Applied (newest)</option>
              <option value="appliedDate:asc">Applied (oldest)</option>
              <option value="company:asc">Company (A to Z)</option>
              <option value="stage:asc">Pipeline stage</option>
            </select>
          </div>
        </div>
      </div>

      {hasSamples && (
        <div className="mx-auto max-w-[1440px] px-4 pb-4 sm:px-8">
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-lane)',
              color: 'var(--ink-secondary)',
            }}
          >
            <span>
              Sample template entries are active. They are labeled [Sample] so you can remove them anytime.
            </span>
            <button
              type="button"
              onClick={onClearSamples}
              className="btn-soft min-h-[34px] px-3 py-1 font-medium"
            >
              Clear sample entries
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
