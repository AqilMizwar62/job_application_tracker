import { useState } from 'react';
import { STAGES } from '../constants/stages.js';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EditIcon,
  ExternalLinkIcon,
  PlusIcon,
  TrashIcon,
} from './Icons.jsx';

const WORK_TYPE_LABELS = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
};

export function KanbanBoard({
  applications,
  onAddToStage,
  onEdit,
  onDelete,
  onMoveStage,
}) {
  const [mobileStage, setMobileStage] = useState('wishlist');
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetStage, setDropTargetStage] = useState(null);

  const grouped = new Map();
  for (const stage of STAGES) {
    grouped.set(stage.id, []);
  }
  for (const app of applications) {
    grouped.get(app.stage)?.push(app);
  }

  function handleDragStart(e, id) {
    setDraggedId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e, stageId) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropTargetStage !== stageId) {
      setDropTargetStage(stageId);
    }
  }

  function handleDragLeave(stageId) {
    if (dropTargetStage === stageId) {
      setDropTargetStage(null);
    }
  }

  function handleDrop(e, targetStage) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedId;
    setDraggedId(null);
    setDropTargetStage(null);
    if (!id) return;
    const item = applications.find((a) => a.id === id);
    if (item && item.stage !== targetStage) {
      onMoveStage(id, targetStage);
    }
  }

  function renderColumn(stageIndex, isMobileSingle) {
    const stage = STAGES[stageIndex];
    const items = grouped.get(stage.id) ?? [];
    const isOver = dropTargetStage === stage.id;
    const prevStage = stageIndex > 0 ? STAGES[stageIndex - 1] : null;
    const nextStage = stageIndex < STAGES.length - 1 ? STAGES[stageIndex + 1] : null;

    return (
      <section
        key={stage.id}
        aria-label={`${stage.label} stage (${items.length})`}
        onDragOver={(e) => handleDragOver(e, stage.id)}
        onDragLeave={() => handleDragLeave(stage.id)}
        onDrop={(e) => handleDrop(e, stage.id)}
        className={`flex min-w-0 flex-col rounded border transition-colors duration-120 ${
          isMobileSingle ? 'w-full' : 'min-h-[320px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-tray)',
          borderColor: isOver ? 'var(--accent)' : 'var(--border-subtle)',
          borderStyle: isOver ? 'dashed' : 'solid',
        }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="inline-block rounded-xs px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: stage.bgVar,
                color: stage.inkVar,
              }}
            >
              {stage.label}
            </span>
            <span
              className="tabular-nums text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {items.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAddToStage(stage.id)}
            aria-label={`Add application to ${stage.label}`}
            className="inline-flex h-[36px] min-w-[36px] items-center justify-center rounded border px-2 text-xs font-medium transition-colors duration-120 hover:opacity-85 sm:h-[32px] sm:min-w-[32px]"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            <PlusIcon />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-2.5">
          {items.length === 0 ? (
            <p
              className="rounded border border-dashed px-3 py-6 text-center text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              No roles in {stage.label}.
            </p>
          ) : (
            items.map((app) => {
              const workLabel = app.workType ? WORK_TYPE_LABELS[app.workType] : '';
              const metaParts = [app.location, workLabel].filter(Boolean);

              return (
                <article
                  key={app.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDropTargetStage(null);
                  }}
                  className="min-w-0 rounded border transition-colors duration-120"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderTopWidth: '3px',
                    borderTopColor: stage.inkVar,
                    opacity: draggedId === app.id ? 0.55 : 1,
                  }}
                >
                  <div className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-xs font-semibold uppercase tracking-wide"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {app.company}
                        </p>
                        <h3
                          className="mt-0.5 break-words text-sm font-semibold leading-snug"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {app.role}
                        </h3>
                      </div>

                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open job posting for ${app.role} at ${app.company}`}
                          className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded border"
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

                    {(metaParts.length > 0 || app.salary || app.appliedDate) && (
                      <dl
                        className="mt-2.5 space-y-1 text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {metaParts.length > 0 && (
                          <div className="flex flex-wrap gap-x-1.5">
                            <dt className="sr-only">Location</dt>
                            <dd className="break-words">{metaParts.join(' / ')}</dd>
                          </div>
                        )}
                        {app.salary && (
                          <div>
                            <dt className="sr-only">Compensation</dt>
                            <dd className="tabular-nums break-words">{app.salary}</dd>
                          </div>
                        )}
                        {app.appliedDate && (
                          <div>
                            <dt className="sr-only">Applied date</dt>
                            <dd className="tabular-nums">Applied {app.appliedDate}</dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {app.notes && (
                      <p
                        className="mt-2.5 line-clamp-2 border-t pt-2 text-xs leading-relaxed"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        {app.notes}
                      </p>
                    )}

                    <div
                      className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!prevStage}
                          onClick={() => prevStage && onMoveStage(app.id, prevStage.id)}
                          aria-label={
                            prevStage
                              ? `Move ${app.role} at ${app.company} to ${prevStage.label}`
                              : 'Already at first stage'
                          }
                          title={prevStage ? `Move to ${prevStage.label}` : 'First stage'}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border px-2 disabled:opacity-40"
                          style={{
                            borderColor: 'var(--border-control)',
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          <ChevronLeftIcon />
                        </button>

                        <button
                          type="button"
                          disabled={!nextStage}
                          onClick={() => nextStage && onMoveStage(app.id, nextStage.id)}
                          aria-label={
                            nextStage
                              ? `Move ${app.role} at ${app.company} to ${nextStage.label}`
                              : 'Already at final stage'
                          }
                          title={nextStage ? `Move to ${nextStage.label}` : 'Final stage'}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border px-2 disabled:opacity-40"
                          style={{
                            borderColor: 'var(--border-control)',
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          <ChevronRightIcon />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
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
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    );
  }

  const activeMobileStageIndex = STAGES.findIndex((s) => s.id === mobileStage);

  return (
    <div id="panel-kanban" role="tabpanel" aria-labelledby="tab-kanban">
      <div className="block sm:hidden">
        <div
          className="mb-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Select pipeline stage"
        >
          {STAGES.map((stage) => {
            const count = grouped.get(stage.id)?.length ?? 0;
            const isSelected = mobileStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setMobileStage(stage.id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold"
                style={
                  isSelected
                    ? {
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }
                    : {
                        borderColor: 'var(--border-control)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--ink-primary)',
                      }
                }
              >
                <span>{stage.label}</span>
                <span className="tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {renderColumn(activeMobileStageIndex >= 0 ? activeMobileStageIndex : 0, true)}
      </div>

      <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {STAGES.map((_, index) => renderColumn(index, false))}
      </div>
    </div>
  );
}
