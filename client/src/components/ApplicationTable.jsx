import { STAGES, getStageMeta } from '../constants/stages.js';
import { EditIcon, ExternalLinkIcon, SortIcon, TrashIcon } from './Icons.jsx';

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

          return (
            <li
              key={app.id}
              className="rounded border p-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderTopWidth: '3px',
                borderTopColor: stage.inkVar,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {app.company}
                  </p>
                  <h2
                    className="mt-0.5 text-base font-semibold"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.role}
                  </h2>
                </div>
                <span
                  className="shrink-0 rounded-xs px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: stage.bgVar,
                    color: stage.inkVar,
                  }}
                >
                  {stage.label}
                </span>
              </div>

              <dl
                className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t pt-3 text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <dt style={{ color: 'var(--ink-secondary)' }}>Location</dt>
                  <dd className="mt-0.5 font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {locationLine || '-'}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--ink-secondary)' }}>Applied date</dt>
                  <dd
                    className="tabular-nums mt-0.5 font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.appliedDate || '-'}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--ink-secondary)' }}>Compensation</dt>
                  <dd
                    className="tabular-nums mt-0.5 font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.salary || '-'}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--ink-secondary)' }}>Posting</dt>
                  <dd className="mt-0.5">
                    {app.jobUrl ? (
                      <a
                        href={app.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        <span>Open link</span>
                        <ExternalLinkIcon />
                      </a>
                    ) : (
                      <span style={{ color: 'var(--ink-secondary)' }}>-</span>
                    )}
                  </dd>
                </div>
              </dl>

              {app.notes && (
                <p
                  className="mt-3 border-t pt-2.5 text-xs leading-relaxed"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {app.notes}
                </p>
              )}

              <div
                className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-[140px] flex-1">
                  <label htmlFor={`mobile-stage-${app.id}`} className="sr-only">
                    Change stage for {app.role} at {app.company}
                  </label>
                  <select
                    id={`mobile-stage-${app.id}`}
                    value={app.stage}
                    onChange={(e) => onChangeStage(app.id, e.target.value)}
                    className="min-h-[44px] w-full px-2.5 text-sm"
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
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded border px-3 text-sm font-medium"
                  style={{
                    borderColor: 'var(--border-control)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <EditIcon />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(app)}
                  aria-label={`Delete ${app.role} at ${app.company}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border px-3"
                  style={{
                    borderColor: 'var(--border-control)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--stage-rejected-ink)',
                  }}
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div
        className="hidden overflow-x-auto rounded border md:block"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr
              className="border-b text-xs font-semibold uppercase tracking-wide"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-tray)',
                color: 'var(--ink-secondary)',
              }}
            >
              <th scope="col" className="px-4 py-3" aria-sort={ariaSortFor('company')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('company')}
                  className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <span>Company &amp; Role</span>
                  <SortIcon />
                </button>
              </th>
              <th scope="col" className="px-4 py-3" aria-sort={ariaSortFor('stage')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('stage')}
                  className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <span>Stage</span>
                  <SortIcon />
                </button>
              </th>
              <th scope="col" className="px-4 py-3">
                Location
              </th>
              <th scope="col" className="px-4 py-3">
                Compensation
              </th>
              <th scope="col" className="px-4 py-3" aria-sort={ariaSortFor('appliedDate')}>
                <button
                  type="button"
                  onClick={() => onToggleSort('appliedDate')}
                  className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <span>Applied</span>
                  <SortIcon />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {applications.map((app) => {
              const stage = getStageMeta(app.stage);
              const workLabel = app.workType ? WORK_TYPE_LABELS[app.workType] : '';
              const locationLine = [app.location, workLabel].filter(Boolean).join(' / ');

              return (
                <tr
                  key={app.id}
                  className="border-b last:border-b-0"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                          {app.role}
                        </div>
                        <div className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                          {app.company}
                        </div>
                        {app.notes && (
                          <div
                            className="mt-1 max-w-md truncate text-xs"
                            style={{ color: 'var(--ink-secondary)' }}
                            title={app.notes}
                          >
                            {app.notes}
                          </div>
                        )}
                      </div>
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open job posting for ${app.role} at ${app.company}`}
                          className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded border"
                          style={{
                            borderColor: 'var(--border-control)',
                            color: 'var(--ink-primary)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          <ExternalLinkIcon />
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: stage.inkVar }}
                        aria-hidden="true"
                      />
                      <label htmlFor={`table-stage-${app.id}`} className="sr-only">
                        Stage for {app.role} at {app.company}
                      </label>
                      <select
                        id={`table-stage-${app.id}`}
                        value={app.stage}
                        onChange={(e) => onChangeStage(app.id, e.target.value)}
                        className="min-h-[38px] px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: stage.bgVar,
                          color: stage.inkVar,
                          borderColor: stage.inkVar,
                        }}
                      >
                        {STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="px-4 py-3 align-top text-xs" style={{ color: 'var(--ink-primary)' }}>
                    {locationLine || <span style={{ color: 'var(--ink-secondary)' }}>-</span>}
                  </td>

                  <td
                    className="tabular-nums px-4 py-3 align-top text-xs"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.salary || <span style={{ color: 'var(--ink-secondary)' }}>-</span>}
                  </td>

                  <td
                    className="tabular-nums px-4 py-3 align-top text-xs"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {app.appliedDate || <span style={{ color: 'var(--ink-secondary)' }}>-</span>}
                  </td>

                  <td className="px-4 py-3 text-right align-top">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        aria-label={`Edit ${app.role} at ${app.company}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded border px-2.5 text-xs font-medium"
                        style={{
                          borderColor: 'var(--border-control)',
                          backgroundColor: 'var(--bg-canvas)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        <EditIcon />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        aria-label={`Delete ${app.role} at ${app.company}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border px-2"
                        style={{
                          borderColor: 'var(--border-control)',
                          backgroundColor: 'var(--bg-canvas)',
                          color: 'var(--stage-rejected-ink)',
                        }}
                      >
                        <TrashIcon />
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
