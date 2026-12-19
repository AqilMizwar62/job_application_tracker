import { useState } from 'react';
import { STAGES } from '../constants/stages.js';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EditIcon,
  ExternalLinkIcon,
  PaperclipIcon,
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
        className={`flex min-w-0 flex-col rounded-2xl p-3 transition-colors duration-150 ${
          isMobileSingle ? 'w-full' : 'min-h-[340px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-lane)',
          outline: isOver ? '2px dashed var(--accent)' : '2px dashed transparent',
          outlineOffset: '-2px',
        }}
      >
        <div className="mb-2 flex items-center justify-between gap-2 px-1 pt-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              className="inline-block truncate rounded-lg px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: stage.bgVar,
                color: stage.inkVar,
              }}
            >
              {stage.label}
            </h2>
            <span
              className="tabular-nums text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {items.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAddToStage(stage.id)}
            aria-label={`Add application to ${stage.label}`}
            className="btn-ghost inline-flex h-[36px] w-[36px] items-center justify-center sm:h-[32px] sm:w-[32px]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <PlusIcon />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3">
          {items.length === 0 ? (
            <p
              className="px-2 py-8 text-center text-xs"
              style={{ color: 'var(--ink-secondary)' }}
            >
              No roles yet
            </p>
          ) : (
            items.map((app) => {
              const workLabel = app.workType ? WORK_TYPE_LABELS[app.workType] : '';
              const metaParts = [app.location, workLabel].filter(Boolean);
              const mediaList = Array.isArray(app.media) ? app.media : [];
              const firstImage = mediaList.find((m) =>
                m.mimeType?.startsWith('image/'),
              );

              return (
                <article
                  key={app.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, app.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDropTargetStage(null);
                  }}
                  className="app-card min-w-0 cursor-grab p-4 active:cursor-grabbing"
                  style={{
                    opacity: draggedId === app.id ? 0.5 : 1,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3
                        className="break-words text-[0.95rem] font-semibold leading-snug"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {app.role}
                      </h3>
                      <p
                        className="mt-0.5 truncate text-xs font-medium"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {app.company}
                      </p>
                    </div>

                    {app.jobUrl && (
                      <a
                        href={app.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open job posting for ${app.role} at ${app.company}`}
                        className="btn-ghost inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <ExternalLinkIcon />
                      </a>
                    )}
                  </div>

                  {firstImage && (
                    <a
                      href={firstImage.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block overflow-hidden rounded-lg"
                    >
                      <img
                        src={firstImage.url}
                        alt={`${firstImage.fileName} attached to ${app.company}`}
                        width="240"
                        height="112"
                        className="h-28 w-full object-cover"
                      />
                    </a>
                  )}

                  {(metaParts.length > 0 || app.salary || mediaList.length > 0) && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {metaParts.length > 0 && (
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--bg-control)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {metaParts.join(' / ')}
                        </span>
                      )}
                      {app.salary && (
                        <span
                          className="tabular-nums rounded-md px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--bg-control)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {app.salary}
                        </span>
                      )}
                      {mediaList.length > 0 && (
                        <span
                          className="tabular-nums inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--bg-control)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <PaperclipIcon size={12} />
                          {mediaList.length} {mediaList.length === 1 ? 'file' : 'files'}
                        </span>
                      )}
                    </div>
                  )}

                  {app.notes && (
                    <p
                      className="mt-2.5 line-clamp-2 text-xs leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {app.notes}
                    </p>
                  )}

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="tabular-nums text-[11px]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {app.appliedDate ? `Applied ${app.appliedDate}` : ''}
                    </span>

                    <div className="flex items-center gap-0.5">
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
                        className="btn-ghost inline-flex h-[34px] w-[34px] items-center justify-center disabled:opacity-30 sm:h-[30px] sm:w-[30px]"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <ChevronLeftIcon size={15} />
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
                        className="btn-ghost inline-flex h-[34px] w-[34px] items-center justify-center disabled:opacity-30 sm:h-[30px] sm:w-[30px]"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <ChevronRightIcon size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        aria-label={`Edit ${app.role} at ${app.company}`}
                        title="Edit application"
                        className="btn-ghost inline-flex h-[34px] w-[34px] items-center justify-center sm:h-[30px] sm:w-[30px]"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <EditIcon size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(app)}
                        aria-label={`Delete ${app.role} at ${app.company}`}
                        title="Delete application"
                        className="btn-ghost-danger inline-flex h-[34px] w-[34px] items-center justify-center sm:h-[30px] sm:w-[30px]"
                      >
                        <TrashIcon size={14} />
                      </button>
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
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150"
                style={
                  isSelected
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }
                    : {
                        backgroundColor: 'var(--bg-lane)',
                        color: 'var(--ink-primary)',
                      }
                }
              >
                <span>{stage.label}</span>
                <span className="tabular-nums opacity-80">{count}</span>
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
