import { useEffect, useRef, useState } from 'react';
import { STAGES } from '../constants/stages.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { isValidHttpUrl } from '../utils/storage.js';
import { CloseIcon, FileIcon, PaperclipIcon, TrashIcon } from './Icons.jsx';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES_PER_SAVE = 5;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ApplicationModal({
  isOpen,
  initialData,
  defaultStage,
  isSaving = false,
  onClose,
  onSave,
}) {
  const dialogRef = useRef(null);
  const companyRef = useRef(null);
  const roleRef = useRef(null);
  const urlRef = useRef(null);
  const fileInputRef = useRef(null);
  const queuedItemsRef = useRef([]);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState(defaultStage);
  const [workType, setWorkType] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [appliedDate, setAppliedDate] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [existingMedia, setExistingMedia] = useState([]);
  const [removedMediaIds, setRemovedMediaIds] = useState([]);
  const [queuedItems, setQueuedItems] = useState([]);
  const [mediaError, setMediaError] = useState('');
  const [errors, setErrors] = useState({});

  useFocusTrap(isOpen, dialogRef, onClose);

  function revokePreviewUrls(items) {
    for (const item of items) {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    }
  }

  useEffect(() => {
    queuedItemsRef.current = queuedItems;
  }, [queuedItems]);

  useEffect(() => {
    if (!isOpen) {
      revokePreviewUrls(queuedItemsRef.current);
      setQueuedItems([]);
      return;
    }

    revokePreviewUrls(queuedItemsRef.current);
    setQueuedItems([]);
    setRemovedMediaIds([]);
    setMediaError('');

    if (initialData) {
      setCompany(initialData.company);
      setRole(initialData.role);
      setStage(initialData.stage);
      setWorkType(initialData.workType);
      setLocation(initialData.location);
      setSalary(initialData.salary);
      setAppliedDate(initialData.appliedDate);
      setJobUrl(initialData.jobUrl);
      setNotes(initialData.notes);
      setExistingMedia(Array.isArray(initialData.media) ? initialData.media : []);
    } else {
      setCompany('');
      setRole('');
      setStage(defaultStage);
      setWorkType('');
      setLocation('');
      setSalary('');
      setAppliedDate(new Date().toISOString().slice(0, 10));
      setJobUrl('');
      setNotes('');
      setExistingMedia([]);
    }
    setErrors({});
  }, [isOpen, initialData, defaultStage]);

  useEffect(() => {
    return () => {
      revokePreviewUrls(queuedItemsRef.current);
    };
  }, []);

  if (!isOpen) return null;

  function handleSelectMedia(e) {
    const picked = Array.from(e.target.files ?? []);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (picked.length === 0) return;

    const nextQueued = [];
    const problems = [];

    const remainingSlots = MAX_FILES_PER_SAVE - queuedItems.length;
    if (remainingSlots <= 0) {
      setMediaError(`You can attach up to ${MAX_FILES_PER_SAVE} new files per save.`);
      return;
    }

    for (const file of picked) {
      if (nextQueued.length >= remainingSlots) {
        problems.push(`Maximum ${MAX_FILES_PER_SAVE} new files per save.`);
        break;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        problems.push(`${file.name}: unsupported type. Use JPG, PNG, WebP, GIF, PDF, DOC, DOCX, or TXT.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        problems.push(`${file.name}: exceeds the 10 MB limit.`);
        continue;
      }
      const isImage = file.type.startsWith('image/');
      nextQueued.push({
        localId: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: isImage ? URL.createObjectURL(file) : null,
      });
    }

    setMediaError(problems.join(' '));
    if (nextQueued.length > 0) {
      setQueuedItems((prev) => [...prev, ...nextQueued]);
    }
  }

  function handleRemoveExisting(mediaId) {
    setExistingMedia((prev) => prev.filter((item) => item.id !== mediaId));
    setRemovedMediaIds((prev) => [...prev, mediaId]);
  }

  function handleRemoveQueued(localId) {
    setQueuedItems((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.localId !== localId);
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isSaving) return;

    const nextErrors = {};
    if (!company.trim()) {
      nextErrors.company = 'Enter a company or organization name.';
    }
    if (!role.trim()) {
      nextErrors.role = 'Enter the job title or role.';
    }
    if (jobUrl.trim() && !isValidHttpUrl(jobUrl)) {
      nextErrors.jobUrl = 'Enter a full URL starting with https:// or http://.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.company) {
        companyRef.current?.focus();
      } else if (nextErrors.role) {
        roleRef.current?.focus();
      } else if (nextErrors.jobUrl) {
        urlRef.current?.focus();
      }
      return;
    }

    onSave(
      {
        company: company.trim(),
        role: role.trim(),
        stage,
        workType,
        location: location.trim(),
        salary: salary.trim(),
        appliedDate: appliedDate.trim(),
        jobUrl: jobUrl.trim(),
        notes: notes.trim(),
      },
      initialData?.id,
      {
        queuedFiles: queuedItems.map((item) => item.file),
        removedMediaIds,
      },
    );
  }

  const totalMediaCount = existingMedia.length + queuedItems.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ backgroundColor: 'var(--backdrop-scrim)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSaving) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-modal-title"
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-2xl sm:rounded-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2
            id="app-modal-title"
            className="font-editorial text-2xl font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {initialData ? 'Edit application' : 'Add application'}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close application form"
            className="btn-ghost inline-flex h-[40px] w-[40px] items-center justify-center disabled:opacity-45"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-y-auto px-6 pt-2 pb-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-company"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Company *
              </label>
              <input
                ref={companyRef}
                id="field-company"
                type="text"
                required
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value);
                  if (errors.company) setErrors((prev) => ({ ...prev, company: undefined }));
                }}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? 'error-company' : undefined}
                placeholder="e.g. Company or studio name"
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              />
              {errors.company && (
                <p
                  id="error-company"
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: 'var(--stage-rejected-ink)' }}
                >
                  {errors.company}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-role"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Role title *
              </label>
              <input
                ref={roleRef}
                id="field-role"
                type="text"
                required
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  if (errors.role) setErrors((prev) => ({ ...prev, role: undefined }));
                }}
                aria-invalid={Boolean(errors.role)}
                aria-describedby={errors.role ? 'error-role' : undefined}
                placeholder="e.g. Frontend Engineer"
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              />
              {errors.role && (
                <p
                  id="error-role"
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: 'var(--stage-rejected-ink)' }}
                >
                  {errors.role}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-stage"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Pipeline stage
              </label>
              <select
                id="field-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              >
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-work-type"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Work arrangement
              </label>
              <select
                id="field-work-type"
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              >
                <option value="">Not specified</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="field-location"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Location
              </label>
              <input
                id="field-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. City or region"
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="field-salary"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Compensation range
              </label>
              <input
                id="field-salary"
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. 95,000 - 115,000"
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="field-date"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Applied date
              </label>
              <input
                id="field-date"
                type="date"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="field-modal tabular-nums min-h-[44px] w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="field-url"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Job posting URL
              </label>
              <input
                ref={urlRef}
                id="field-url"
                type="url"
                value={jobUrl}
                onChange={(e) => {
                  setJobUrl(e.target.value);
                  if (errors.jobUrl) setErrors((prev) => ({ ...prev, jobUrl: undefined }));
                }}
                aria-invalid={Boolean(errors.jobUrl)}
                aria-describedby={errors.jobUrl ? 'error-url' : undefined}
                placeholder="https://example.com/careers/role"
                className="field-modal min-h-[44px] w-full px-3.5 text-sm"
              />
              {errors.jobUrl && (
                <p
                  id="error-url"
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: 'var(--stage-rejected-ink)' }}
                >
                  {errors.jobUrl}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="field-notes"
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Notes
            </label>
            <textarea
              id="field-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interview stages, recruiter contacts, or follow-up dates..."
              className="field-modal w-full p-3.5 text-sm"
            />
          </div>

          {/* Add media section (local disk dev / AWS S3 production) */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label
                  htmlFor="field-media"
                  className="block text-xs font-medium"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Media &amp; files ({totalMediaCount})
                </label>
                <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  Images, PDF, DOC, DOCX, or TXT (max 10 MB each, up to 5 new files).
                </p>
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => fileInputRef.current?.click()}
                className="btn-soft inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <PaperclipIcon size={14} />
                <span>Add media</span>
              </button>

              <input
                ref={fileInputRef}
                id="field-media"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,.pdf,.doc,.docx,.txt"
                onChange={handleSelectMedia}
                className="sr-only"
              />
            </div>

            {mediaError && (
              <p
                role="alert"
                className="mt-2 rounded-lg px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--stage-rejected-bg)',
                  color: 'var(--stage-rejected-ink)',
                }}
              >
                {mediaError}
              </p>
            )}

            {totalMediaCount > 0 && (
              <ul className="mt-3 space-y-2" aria-label="Attached media files">
                {existingMedia.map((media) => {
                  const isImage = media.mimeType?.startsWith('image/');
                  return (
                    <li
                      key={media.id}
                      className="flex items-center gap-3 rounded-xl px-3 py-2"
                      style={{ backgroundColor: 'var(--bg-lane)' }}
                    >
                      {isImage ? (
                        <img
                          src={media.url}
                          alt={media.fileName}
                          width="40"
                          height="40"
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: 'var(--bg-control)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <FileIcon size={16} />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <a
                          href={media.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate text-xs font-semibold underline"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {media.fileName}
                        </a>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                          <span className="tabular-nums">{formatFileSize(media.fileSize)}</span>
                          <span
                            className="rounded px-1.5 py-0.25 font-medium uppercase"
                            style={{
                              backgroundColor: 'var(--bg-control)',
                              color: 'var(--ink-secondary)',
                            }}
                          >
                            {media.storageDriver === 's3' ? 'S3' : 'Local'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleRemoveExisting(media.id)}
                        aria-label={`Remove ${media.fileName}`}
                        className="btn-ghost-danger inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center disabled:opacity-45"
                      >
                        <TrashIcon size={14} />
                      </button>
                    </li>
                  );
                })}

                {queuedItems.map((item) => (
                  <li
                    key={item.localId}
                    className="flex items-center gap-3 rounded-xl px-3 py-2"
                    style={{ backgroundColor: 'var(--bg-lane)' }}
                  >
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        width="40"
                        height="40"
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <span
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: 'var(--bg-control)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        <FileIcon size={16} />
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-xs font-semibold"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {item.file.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                        <span className="tabular-nums">{formatFileSize(item.file.size)}</span>
                        <span
                          className="rounded px-1.5 py-0.25 font-medium"
                          style={{
                            backgroundColor: 'var(--stage-offer-bg)',
                            color: 'var(--stage-offer-ink)',
                          }}
                        >
                          Ready to upload
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleRemoveQueued(item.localId)}
                      aria-label={`Remove ${item.file.name}`}
                      className="btn-ghost-danger inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center disabled:opacity-45"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="btn-ghost min-h-[42px] px-4 py-2 text-sm font-medium disabled:opacity-45"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary min-h-[42px] px-5 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : initialData
                  ? 'Save changes'
                  : 'Save application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
