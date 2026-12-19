import { useEffect, useRef, useState } from 'react';
import { STAGES } from '../constants/stages.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { isValidHttpUrl } from '../utils/storage.js';
import { CloseIcon } from './Icons.jsx';

export function ApplicationModal({
  isOpen,
  initialData,
  defaultStage,
  onClose,
  onSave,
}) {
  const dialogRef = useRef(null);
  const companyRef = useRef(null);
  const roleRef = useRef(null);
  const urlRef = useRef(null);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState(defaultStage);
  const [workType, setWorkType] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [appliedDate, setAppliedDate] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (!isOpen) return;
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
    }
    setErrors({});
  }, [isOpen, initialData, defaultStage]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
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
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ backgroundColor: 'var(--backdrop-scrim)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-modal-title"
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-lg border sm:rounded-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-control)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2
            id="app-modal-title"
            className="font-editorial text-xl font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {initialData ? 'Edit application' : 'Add application'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded border"
            style={{
              borderColor: 'var(--border-control)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--ink-primary)',
            }}
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-y-auto px-5 py-4 pb-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-company"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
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
                className="min-h-[44px] w-full px-3 text-sm"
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
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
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
                className="min-h-[44px] w-full px-3 text-sm"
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
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Pipeline stage
              </label>
              <select
                id="field-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="min-h-[44px] w-full px-3 text-sm"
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
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Work arrangement
              </label>
              <select
                id="field-work-type"
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
                className="min-h-[44px] w-full px-3 text-sm"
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
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Location
              </label>
              <input
                id="field-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. City or region"
                className="min-h-[44px] w-full px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="field-salary"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Compensation range
              </label>
              <input
                id="field-salary"
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. 95,000 - 115,000"
                className="min-h-[44px] w-full px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="field-date"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Applied date
              </label>
              <input
                id="field-date"
                type="date"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="min-h-[44px] w-full px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="field-url"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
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
                className="min-h-[44px] w-full px-3 text-sm"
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
              className="mb-1 block text-xs font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Notes
            </label>
            <textarea
              id="field-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Interview stages, recruiter contacts, or follow-up dates..."
              className="w-full p-3 text-sm"
            />
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded border px-4 py-2 text-sm font-medium"
              style={{
                borderColor: 'var(--border-control)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--ink-primary)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded px-5 py-2 text-sm font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              {initialData ? 'Save changes' : 'Save application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
