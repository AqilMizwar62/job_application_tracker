import { useCallback, useEffect, useMemo, useState } from 'react';
import { STAGE_INDEX } from './constants/stages.js';
import {
  createSampleApplications,
  loadTheme,
  loadViewMode,
  saveTheme,
  saveViewMode,
} from './utils/storage.js';
import {
  clearSampleApplications,
  createApplication,
  deleteApplication,
  deleteApplicationMedia,
  fetchApplications,
  importApplicationsToApi,
  updateApplication,
  updateApplicationStage,
  uploadApplicationMedia,
} from './utils/api.js';
import { Header } from './components/Header.jsx';
import { Toolbar } from './components/Toolbar.jsx';
import { KanbanBoard } from './components/KanbanBoard.jsx';
import { ApplicationTable } from './components/ApplicationTable.jsx';
import { ApplicationModal } from './components/ApplicationModal.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { DataTransferModal } from './components/DataTransferModal.jsx';
import {
  ApiErrorState,
  FilteredEmptyState,
  FirstRunEmptyState,
  LoadingState,
} from './components/EmptyErrorStates.jsx';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [theme, setTheme] = useState(() => loadTheme());
  const [viewMode, setViewMode] = useState(() => loadViewMode());

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [sortKey, setSortKey] = useState('updatedAt');
  const [sortDir, setSortDir] = useState('desc');

  const [appModalState, setAppModalState] = useState({
    isOpen: false,
    editing: null,
    defaultStage: 'wishlist',
  });

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveViewMode(viewMode);
  }, [viewMode]);

  const loadFromApi = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const data = await fetchApplications();
      setApplications(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load applications from the API.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFromApi();
  }, [loadFromApi]);

  async function handleSaveApplication(input, existingId, mediaChanges) {
    setIsMutating(true);
    setActionError(null);
    const queuedFiles = mediaChanges?.queuedFiles ?? [];
    const removedMediaIds = mediaChanges?.removedMediaIds ?? [];

    try {
      let savedApp;
      if (existingId) {
        savedApp = await updateApplication(existingId, input);
      } else {
        savedApp = await createApplication(input);
      }

      const currentMedia = Array.isArray(savedApp.media) ? savedApp.media : [];
      const keptMedia = currentMedia.filter(
        (m) => !removedMediaIds.includes(m.id),
      );

      for (const mediaId of removedMediaIds) {
        await deleteApplicationMedia(savedApp.id, mediaId);
      }

      let uploadedMedia = [];
      if (queuedFiles.length > 0) {
        uploadedMedia = await uploadApplicationMedia(savedApp.id, queuedFiles);
      }

      const finalApp = {
        ...savedApp,
        media: [...keptMedia, ...uploadedMedia],
      };

      setApplications((prev) =>
        existingId
          ? prev.map((item) => (item.id === existingId ? finalApp : item))
          : [finalApp, ...prev],
      );

      const mediaNote =
        uploadedMedia.length > 0
          ? ` with ${uploadedMedia.length} ${uploadedMedia.length === 1 ? 'file' : 'files'}`
          : '';
      setAnnouncement(
        existingId
          ? `Updated ${finalApp.role} at ${finalApp.company}${mediaNote}.`
          : `Added ${finalApp.role} at ${finalApp.company}${mediaNote}.`,
      );
      setAppModalState((prev) => ({ ...prev, isOpen: false, editing: null }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not save application.';
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleMoveStage(id, nextStage) {
    const target = applications.find((a) => a.id === id);
    if (!target || target.stage === nextStage) return;

    const previous = applications;
    setActionError(null);
    setApplications((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stage: nextStage, updatedAt: new Date().toISOString() }
          : item,
      ),
    );

    try {
      const updated = await updateApplicationStage(id, nextStage);
      setApplications((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      setAnnouncement(
        `Moved ${target.role} at ${target.company} to ${nextStage}.`,
      );
    } catch (err) {
      setApplications(previous);
      const message =
        err instanceof Error ? err.message : 'Could not update stage.';
      setActionError(message);
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    const toDelete = pendingDelete;
    setIsMutating(true);
    setActionError(null);

    try {
      await deleteApplication(toDelete.id);
      setApplications((prev) => prev.filter((a) => a.id !== toDelete.id));
      setAnnouncement(`Deleted ${toDelete.role} at ${toDelete.company}.`);
      setPendingDelete(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not delete application.';
      setActionError(message);
      setPendingDelete(null);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleLoadSamples() {
    setIsMutating(true);
    setActionError(null);
    try {
      const samples = createSampleApplications();
      const result = await importApplicationsToApi(samples, 'merge');
      setApplications(result.applications);
      setAnnouncement('Loaded 5 labeled sample applications into MySQL.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not load sample template.';
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleClearSamples() {
    setIsMutating(true);
    setActionError(null);
    try {
      await clearSampleApplications();
      setApplications((prev) => prev.filter((a) => !a.isSample));
      setAnnouncement('Cleared sample entries.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not clear sample entries.';
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleImport(imported, mode) {
    const result = await importApplicationsToApi(imported, mode);
    setApplications(result.applications);
    setActionError(null);
    if (mode === 'replace') {
      setAnnouncement(
        `Replaced MySQL database with ${result.applications.length} imported applications.`,
      );
    } else {
      setAnnouncement(
        `Imported applications: ${result.addedCount} added, ${result.updatedCount} updated.`,
      );
    }
    return {
      added: result.addedCount,
      updated: result.updatedCount,
      total: result.applications.length,
    };
  }

  function handleToggleTableSort(key) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'company' || key === 'stage' ? 'asc' : 'desc');
    }
  }

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = applications.filter((app) => {
      if (stageFilter !== 'all' && app.stage !== stageFilter) {
        return false;
      }
      if (!query) return true;
      return (
        app.company.toLowerCase().includes(query) ||
        app.role.toLowerCase().includes(query) ||
        app.location.toLowerCase().includes(query) ||
        app.notes.toLowerCase().includes(query)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'company') {
        comparison = a.company.localeCompare(b.company);
      } else if (sortKey === 'stage') {
        comparison = STAGE_INDEX[a.stage] - STAGE_INDEX[b.stage];
      } else if (sortKey === 'appliedDate') {
        comparison = (a.appliedDate || '').localeCompare(b.appliedDate || '');
      } else {
        comparison = a.updatedAt.localeCompare(b.updatedAt);
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [applications, searchQuery, stageFilter, sortKey, sortDir]);

  const hasSamples = applications.some((a) => a.isSample);
  const hasActiveFilters = searchQuery.trim() !== '' || stageFilter !== 'all';

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main workspace
      </a>

      <Header
        totalCount={applications.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenTransfer={() => setIsTransferOpen(true)}
        onOpenAdd={() =>
          setAppModalState({
            isOpen: true,
            editing: null,
            defaultStage: stageFilter !== 'all' ? stageFilter : 'wishlist',
          })
        }
      />

      <Toolbar
        viewMode={viewMode}
        onChangeView={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        stageFilter={stageFilter}
        onStageFilterChange={setStageFilter}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortChange={(key, dir) => {
          setSortKey(key);
          setSortDir(dir);
        }}
        hasSamples={hasSamples}
        onClearSamples={() => void handleClearSamples()}
        visibleCount={filteredAndSorted.length}
        totalCount={applications.length}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-8"
      >
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--stage-rejected-bg)',
              color: 'var(--stage-rejected-ink)',
            }}
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="btn-ghost px-2.5 py-1 text-xs font-semibold"
              style={{ color: 'var(--stage-rejected-ink)' }}
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoading ? (
          <LoadingState />
        ) : apiError ? (
          <ApiErrorState message={apiError} onRetry={() => void loadFromApi()} />
        ) : applications.length === 0 ? (
          <FirstRunEmptyState
            isBusy={isMutating}
            onAddFirst={() =>
              setAppModalState({
                isOpen: true,
                editing: null,
                defaultStage: 'wishlist',
              })
            }
            onOpenImport={() => setIsTransferOpen(true)}
            onLoadSamples={() => void handleLoadSamples()}
          />
        ) : filteredAndSorted.length === 0 && hasActiveFilters ? (
          <FilteredEmptyState
            onResetFilters={() => {
              setSearchQuery('');
              setStageFilter('all');
            }}
          />
        ) : viewMode === 'kanban' ? (
          <KanbanBoard
            applications={filteredAndSorted}
            onAddToStage={(stage) =>
              setAppModalState({
                isOpen: true,
                editing: null,
                defaultStage: stage,
              })
            }
            onEdit={(app) =>
              setAppModalState({
                isOpen: true,
                editing: app,
                defaultStage: app.stage,
              })
            }
            onDelete={(app) => setPendingDelete(app)}
            onMoveStage={(id, nextStage) => void handleMoveStage(id, nextStage)}
          />
        ) : (
          <ApplicationTable
            applications={filteredAndSorted}
            sortKey={sortKey}
            sortDir={sortDir}
            onToggleSort={handleToggleTableSort}
            onChangeStage={(id, nextStage) => void handleMoveStage(id, nextStage)}
            onEdit={(app) =>
              setAppModalState({
                isOpen: true,
                editing: app,
                defaultStage: app.stage,
              })
            }
            onDelete={(app) => setPendingDelete(app)}
          />
        )}
      </main>

      <footer
        className="border-t px-4 py-6 sm:px-8"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--ink-secondary)',
        }}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-2 text-center">
          <p
            lang="ar"
            dir="rtl"
            className="font-arabic text-xl leading-loose sm:text-2xl"
            style={{ color: 'var(--ink-primary)' }}
          >
            رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ
          </p>
          <p className="max-w-lg text-xs" style={{ color: 'var(--ink-secondary)' }}>
            "My Lord, indeed I am in need of whatever good You send down to me." (Al-Qasas 28:24)
          </p>
          {announcement && (
            <span
              className="mt-1 text-xs font-medium"
              style={{ color: 'var(--ink-primary)' }}
            >
              {announcement}
            </span>
          )}
        </div>
      </footer>

      <ApplicationModal
        isOpen={appModalState.isOpen}
        initialData={appModalState.editing}
        defaultStage={appModalState.defaultStage}
        isSaving={isMutating}
        onClose={() =>
          setAppModalState((prev) => ({ ...prev, isOpen: false, editing: null }))
        }
        onSave={(input, existingId, mediaChanges) =>
          void handleSaveApplication(input, existingId, mediaChanges)
        }
      />

      <DataTransferModal
        isOpen={isTransferOpen}
        applications={applications}
        onClose={() => setIsTransferOpen(false)}
        onImport={handleImport}
        onExported={(format, count) =>
          setAnnouncement(`Exported ${count} applications to ${format}.`)
        }
      />

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete application"
        message={
          pendingDelete
            ? `Remove ${pendingDelete.role} at ${pendingDelete.company} from MySQL? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete application"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
