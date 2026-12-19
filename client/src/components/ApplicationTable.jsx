import { STAGES, getStageMeta } from '../constants/stages.js';
import {
  EditIcon,
  ExternalLinkIcon,
  PaperclipIcon,
  SortIcon,
  TrashIcon,
} from './Icons.jsx';

const WORK_TYPE_LABELS = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
};

export function ApplicationTable({
  applications,
  sortKey,
  sortDir,
  onToggleSort,
  onChangeStage,
  onEdit,
  onDelete,
}) {
  function ariaSortFor(key) {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  }

  return (
    <div id="panel-table" role="tabpanel" aria-labelledby="tab-table">
      <ul className="space-y-3 md:hidden" aria-label="Job applications list">
        {applications.map((app) => {
          const stage = getStageMeta(app.stage);
          const workLabel = app.workType ? WORK_TYPE_LABELS[app.workType] : '';
          const locationLine = [app.location, workLabel].filter(Boolean).join(' / ');

          const mediaList = Array.isArray(app.media) ? app.media : [];
          return (
            <li key={app.id} className="app-card rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2
                    className="text-base font-semibold"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.role}
                  </h2>
                  <p
                    className="mt-0.5 text-xs font-medium"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {app.company}
                  </p>
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: stage.bgVar,
                    color: stage.inkVar,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: stage.inkVar }}
                    aria-hidden="true"
                  />
                  {stage.label}
                </span>
              </div>

              {(locationLine || app.salary || app.appliedDate || app.jobUrl) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  {locationLine && (
                    <span
                      className="rounded-md px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: 'var(--bg-control)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {locationLine}
                    </span>
                  )}
                  {app.salary && (
                    <span
                      className="tabular-nums rounded-md px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: 'var(--bg-control)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {app.salary}
                    </span>
                  )}
                  {app.appliedDate && (
                    <span
                      className="tabular-nums"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      Applied {app.appliedDate}
                    </span>
                  )}
                  {mediaList.length > 0 && (
                    <a
                      href={mediaList[0].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tabular-nums inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: 'var(--bg-control)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <PaperclipIcon size={12} />
                      <span>
                        {mediaList.length} {mediaList.length === 1 ? 'file' : 'files'}
                      </span>
                    </a>
                  )}
                  {app.jobUrl && (
                    <a
                      href={app.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      <span>Posting</span>
                      <ExternalLinkIcon size={13} />
                    </a>
                  )}
                </div>
              )}

              {app.notes && (
                <p
                  className="mt-2.5 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {app.notes}
                </p>
              )}

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <div className="min-w-[140px] flex-1">
                  <label htmlFor={`mobile-stage-${app.id}`} className="sr-only">
                    Change stage for {app.role} at {app.company}
                  </label>
                  <select
                    id={`mobile-stage-${app.id}`}
                    value={app.stage}
                    onChange={(e) => onChangeStage(app.id, e.target.value)}
                    className="field-soft min-h-[42px] w-full px-3 text-sm"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onEdit(app)}
                  className="btn-soft inline-flex min-h-[42px] items-center gap-1.5 px-3.5 text-sm font-medium"
                >
                  <EditIcon size={15} />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(app)}
                  aria-label={`Delete ${app.role} at ${app.company}`}
                  className="btn-ghost-danger inline-flex min-h-[42px] min-w-[42px] items-center justify-center"
                >
                  <TrashIcon size={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div
        className="hidden overflow-x-auto rounded-2xl md:block"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr
              className="border-b text-xs font-medium"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <th scope="col" className="px-5 py-3.5" aria-sort={ariaSortFor('company')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('company')}
                  className="inline-flex items-center gap-1.5 font-medium"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <span>Role &amp; Company</span>
                  <SortIcon size={14} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5" aria-sort={ariaSortFor('stage')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('stage')}
                  className="inline-flex items-center gap-1.5 font-medium"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <span>Stage</span>
                  <SortIcon size={14} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 font-medium">
                Location
              </th>
              <th scope="col" className="px-5 py-3.5 font-medium">
                Salary
              </th>
              <th scope="col" className="px-5 py-3.5" aria-sort={ariaSortFor('appliedDate')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('appliedDate')}
                  className="inline-flex items-center gap-1.5 font-medium"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <span>Applied</span>
                  <SortIcon size={14} />
                </button>
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {applications.map((app) => {
              const stage = getStageMeta(app.stage);
              const workLabel = app.workType ? WORK_TYPE_LABELS[app.workType] : '';
              const locationLine = [app.location, workLabel].filter(Boolean).join(' / ');
              const mediaList = Array.isArray(app.media) ? app.media : [];

              return (
                <tr
                  key={app.id}
                  className="border-b transition-colors duration-120 last:border-b-0 hover:bg-[var(--bg-lane)]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                          {app.role}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                          <span>{app.company}</span>
                          {mediaList.length > 0 && (
                            <a
                              href={mediaList[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tabular-nums inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
                              style={{
                                backgroundColor: 'var(--bg-control)',
                                color: 'var(--ink-secondary)',
                              }}
                            >
                              <PaperclipIcon size={11} />
                              <span>{mediaList.length}</span>
                            </a>
                          )}
                        </div>
                        {app.notes && (
                          <div
                            className="mt-0.5 max-w-md truncate text-xs"
                            style={{ color: 'var(--ink-secondary)' }}
                            title={app.notes}
                          >
                            {app.notes}
                          </div>
                        )}
                      </div>
                      {mediaList.length > 0 && (
                        <a
                          href={mediaList[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tabular-nums inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium"
                          style={{
                            backgroundColor: 'var(--bg-control)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <PaperclipIcon size={12} />
                          <span>
                            {mediaList.length} {mediaList.length === 1 ? 'file' : 'files'}
                          </span>
                        </a>
                      )}
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open job posting for ${app.role} at ${app.company}`}
                          className="btn-ghost inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          <ExternalLinkIcon size={14} />
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 align-middle">
                    <label htmlFor={`table-stage-${app.id}`} className="sr-only">
                      Stage for {app.role} at {app.company}
                    </label>
                    <select
                      id={`table-stage-${app.id}`}
                      value={app.stage}
                      onChange={(e) => onChangeStage(app.id, e.target.value)}
                      className="min-h-[34px] rounded-lg border border-transparent px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: stage.bgVar,
                        color: stage.inkVar,
                      }}
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-5 py-4 align-middle text-xs" style={{ color: 'var(--ink-primary)' }}>
                    {locationLine || <span style={{ color: 'var(--ink-secondary)' }}>-</span>}
                  </td>

                  <td
                    className="tabular-nums px-5 py-4 align-middle text-xs"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.salary || <span style={{ color: 'var(--ink-secondary)' }}>-</span>}
                  </td>

                  <td
                    className="tabular-nums px-5 py-4 align-middle text-xs"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {app.appliedDate || '-'}
                  </td>

                  <td className="px-5 py-4 text-right align-middle">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        aria-label={`Edit ${app.role} at ${app.company}`}
                        className="btn-ghost inline-flex h-[34px] items-center gap-1.5 px-2.5 text-xs font-medium"
                      >
                        <EditIcon size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        aria-label={`Delete ${app.role} at ${app.company}`}
                        className="btn-ghost-danger inline-flex h-[34px] w-[34px] items-center justify-center"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
