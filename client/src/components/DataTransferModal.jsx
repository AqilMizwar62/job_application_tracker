import { useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import {
  parseFromCsv,
  parseFromJson,
  serializeToCsv,
  serializeToJson,
  triggerFileDownload,
} from '../utils/importExport.js';
import { CloseIcon, DownloadIcon, UploadIcon } from './Icons.jsx';

export function DataTransferModal({
  isOpen,
  applications,
  onClose,
  onImport,
  onExported,
}) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);

  const [importMode, setImportMode] = useState('merge');
  const [isReading, setIsReading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useFocusTrap(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  const hasApps = applications.length > 0;
  const dateStamp = new Date().toISOString().slice(0, 10);

  function handleExportJson() {
    if (!hasApps) return;
    const json = serializeToJson(applications);
    triggerFileDownload(
      `job-applications-${dateStamp}.json`,
      json,
      'application/json;charset=utf-8',
    );
    setFeedback({
      kind: 'success',
      message: `Downloaded ${applications.length} ${
        applications.length === 1 ? 'application' : 'applications'
      } as JSON.`,
    });
    onExported('JSON', applications.length);
  }

  function handleExportCsv() {
    if (!hasApps) return;
    const csv = serializeToCsv(applications);
    triggerFileDownload(
      `job-applications-${dateStamp}.csv`,
      csv,
      'text/csv;charset=utf-8',
    );
    setFeedback({
      kind: 'success',
      message: `Downloaded ${applications.length} ${
        applications.length === 1 ? 'application' : 'applications'
      } as CSV.`,
    });
    onExported('CSV', applications.length);
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    setFeedback(null);

    try {
      const content = await file.text();
      const lowerName = file.name.toLowerCase();
      const isCsv =
        lowerName.endsWith('.csv') ||
        (!lowerName.endsWith('.json') &&
          !content.trimStart().startsWith('{') &&
          !content.trimStart().startsWith('['));

      const parsed = isCsv ? parseFromCsv(content) : parseFromJson(content);

      if (!parsed.ok) {
        setFeedback({ kind: 'error', message: parsed.error });
        return;
      }

      const summary = await onImport(
        parsed.applications,
        importMode,
        parsed.warnings,
      );
      const actionSummary =
        importMode === 'replace'
          ? `Replaced MySQL database with ${summary.total} imported ${
              summary.total === 1 ? 'application' : 'applications'
            }.`
          : `Saved to MySQL: ${summary.added} added, ${summary.updated} updated.`;

      setFeedback({
        kind: 'success',
        message: actionSummary,
        warnings: parsed.warnings.slice(0, 4),
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Could not import the selected file. Check the file and API connection.';
      setFeedback({
        kind: 'error',
        message,
      });
    } finally {
      setIsReading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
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
        aria-labelledby="transfer-modal-title"
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-lg border sm:rounded-md"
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
            id="transfer-modal-title"
            className="font-editorial text-xl font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Import &amp; Export
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import and export dialog"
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

        <div className="space-y-6 overflow-y-auto px-5 py-5 pb-8">
          <section aria-labelledby="export-heading">
            <h3
              id="export-heading"
              className="text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Export current ledger
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {hasApps
                ? `Save all ${applications.length} tracked ${
                    applications.length === 1 ? 'application' : 'applications'
                  } to your computer as a JSON backup or spreadsheet CSV.`
                : 'Add or import at least one application before exporting.'}
            </p>

            <div className="mt-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={!hasApps}
                onClick={handleExportJson}
                className="inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-sm font-medium disabled:opacity-45"
                style={{
                  borderColor: 'var(--border-control)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--ink-primary)',
                }}
              >
                <DownloadIcon />
                <span>Download JSON</span>
              </button>

              <button
                type="button"
                disabled={!hasApps}
                onClick={handleExportCsv}
                className="inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-sm font-medium disabled:opacity-45"
                style={{
                  borderColor: 'var(--border-control)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--ink-primary)',
                }}
              >
                <DownloadIcon />
                <span>Download CSV</span>
              </button>
            </div>
          </section>

          <section
            aria-labelledby="import-heading"
            className="border-t pt-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <h3
              id="import-heading"
              className="text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Import JSON or CSV
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Files must include company and role columns or fields. Optional columns: stage, location, workType, salary, appliedDate, jobUrl, notes.
            </p>

            <fieldset className="mt-3 space-y-2">
              <legend className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                When importing records
              </legend>
              <label className="flex min-h-[36px] items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="import-mode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                />
                <span>Merge with existing applications (update matching company and role)</span>
              </label>
              <label className="flex min-h-[36px] items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="import-mode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                />
                <span>Replace all current applications</span>
              </label>
            </fieldset>

            <div className="mt-4">
              <label
                htmlFor="import-file-input"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Choose a .json or .csv file
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id="import-file-input"
                  type="file"
                  accept=".json,.csv,application/json,text/csv"
                  disabled={isReading}
                  onChange={handleFileSelect}
                  className="block w-full rounded border p-2 text-xs"
                  style={{
                    borderColor: 'var(--border-control)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--ink-primary)',
                  }}
                />
              </div>
              {isReading && (
                <p role="status" className="mt-2 inline-flex items-center gap-1.5 text-xs">
                  <UploadIcon />
                  <span>Saving imported records to MySQL...</span>
                </p>
              )}
            </div>

            {feedback && (
              <div
                role={feedback.kind === 'error' ? 'alert' : 'status'}
                className="mt-4 rounded border p-3 text-xs"
                style={
                  feedback.kind === 'error'
                    ? {
                        borderColor: 'var(--stage-rejected-ink)',
                        backgroundColor: 'var(--stage-rejected-bg)',
                        color: 'var(--stage-rejected-ink)',
                      }
                    : {
                        borderColor: 'var(--stage-offer-ink)',
                        backgroundColor: 'var(--stage-offer-bg)',
                        color: 'var(--stage-offer-ink)',
                      }
                }
              >
                <p className="font-semibold">{feedback.message}</p>
                {feedback.warnings && feedback.warnings.length > 0 && (
                  <ul className="mt-1.5 list-disc pl-4">
                    {feedback.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
