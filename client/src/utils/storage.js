export const STORAGE_KEYS = {
  theme: 'job_tracker_theme_v1',
  viewMode: 'job_tracker_view_v1',
};

const VALID_STAGES = new Set([
  'wishlist',
  'applied',
  'interview',
  'offer',
  'rejected',
]);

const VALID_WORK_TYPES = new Set(['remote', 'hybrid', 'onsite', '']);

export function normalizeStage(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().toLowerCase();
  return VALID_STAGES.has(cleaned) ? cleaned : null;
}

export function normalizeWorkType(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value.trim().toLowerCase().replace('-', '');
  return VALID_WORK_TYPES.has(cleaned) ? cleaned : '';
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `app_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function isValidHttpUrl(value) {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    /* Ignore storage errors */
  }
}

export function loadViewMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.viewMode);
    return saved === 'table' ? 'table' : 'kanban';
  } catch {
    return 'kanban';
  }
}

export function saveViewMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEYS.viewMode, mode);
  } catch {
    /* Ignore storage errors */
  }
}

export function createSampleApplications() {
  const now = new Date().toISOString();
  return [
    {
      id: generateId(),
      company: '[Sample] Northwind Press',
      role: 'Product Designer',
      stage: 'wishlist',
      location: 'Austin, TX',
      workType: 'hybrid',
      salary: 'Placeholder: 110,000 - 125,000',
      appliedDate: '',
      jobUrl: '',
      notes: 'Sample entry: review portfolio requirements before applying.',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      company: '[Sample] Harbor Systems',
      role: 'Frontend Engineer',
      stage: 'applied',
      location: 'Remote',
      workType: 'remote',
      salary: 'Placeholder: 120,000 - 140,000',
      appliedDate: '2026-12-10',
      jobUrl: '',
      notes: 'Sample entry: submitted application via company careers page.',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      company: '[Sample] Linden Ledger',
      role: 'Full-Stack Developer',
      stage: 'interview',
      location: 'Chicago, IL',
      workType: 'hybrid',
      salary: 'Placeholder: 130,000 - 145,000',
      appliedDate: '2026-12-03',
      jobUrl: '',
      notes: 'Sample entry: technical screen scheduled; prepare system notes.',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      company: '[Sample] Alder Civic Lab',
      role: 'UI Engineer',
      stage: 'offer',
      location: 'Seattle, WA',
      workType: 'onsite',
      salary: 'Placeholder: 135,000',
      appliedDate: '2026-11-22',
      jobUrl: '',
      notes: 'Sample entry: reviewing written offer terms and start date.',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      company: '[Sample] Meadow Logistics',
      role: 'Software Engineer',
      stage: 'rejected',
      location: 'Remote',
      workType: 'remote',
      salary: '',
      appliedDate: '2026-11-14',
      jobUrl: '',
      notes: 'Sample entry: role closed after initial review.',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
