import {
  generateId,
  isValidHttpUrl,
  normalizeStage,
  normalizeWorkType,
} from './storage.js';

const CSV_COLUMNS = [
  'company',
  'role',
  'stage',
  'location',
  'workType',
  'salary',
  'appliedDate',
  'jobUrl',
  'notes',
];

export function serializeToJson(apps) {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    applications: apps,
  };
  return JSON.stringify(payload, null, 2);
}

function buildApplicationFromObject(raw, rowLabel, warnings) {
  const company = typeof raw.company === 'string' ? raw.company.trim() : '';
  const role = typeof raw.role === 'string' ? raw.role.trim() : '';

  if (!company || !role) {
    warnings.push(`${rowLabel}: skipped because company or role is missing.`);
    return null;
  }

  let stage = 'wishlist';
  if (raw.stage !== undefined && raw.stage !== null && String(raw.stage).trim() !== '') {
    const normalized = normalizeStage(String(raw.stage));
    if (normalized) {
      stage = normalized;
    } else {
      warnings.push(
        `${rowLabel}: unknown stage "${String(raw.stage)}" defaulted to Wishlist.`,
      );
    }
  }

  const rawUrl = typeof raw.jobUrl === 'string' ? raw.jobUrl.trim() : '';
  let jobUrl = '';
  if (rawUrl) {
    if (isValidHttpUrl(rawUrl)) {
      jobUrl = rawUrl;
    } else {
      warnings.push(`${rowLabel}: invalid URL "${rawUrl}" was cleared.`);
    }
  }

  const now = new Date().toISOString();
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId(),
    company,
    role,
    stage,
    location: typeof raw.location === 'string' ? raw.location.trim() : '',
    workType: normalizeWorkType(raw.workType),
    salary: typeof raw.salary === 'string' ? raw.salary.trim() : '',
    appliedDate: typeof raw.appliedDate === 'string' ? raw.appliedDate.trim() : '',
    jobUrl,
    notes: typeof raw.notes === 'string' ? raw.notes.trim() : '',
    isSample: raw.isSample === true ? true : undefined,
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt.trim()
        ? raw.createdAt
        : now,
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
        ? raw.updatedAt
        : now,
  };
}

export function parseFromJson(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: 'The selected JSON file is empty.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'Could not read JSON. Check that the file contains valid JSON syntax.',
    };
  }

  let items;
  if (Array.isArray(parsed)) {
    items = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.applications)) {
    items = parsed.applications;
  } else {
    return {
      ok: false,
      error:
        'JSON must be an array of applications or an object containing an "applications" array.',
    };
  }

  if (items.length === 0) {
    return {
      ok: false,
      error: 'The JSON file contains zero applications to import.',
    };
  }

  const warnings = [];
  const applications = [];

  items.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      warnings.push(`Item ${index + 1}: skipped because it is not an object.`);
      return;
    }
    const built = buildApplicationFromObject(item, `Item ${index + 1}`, warnings);
    if (built) {
      applications.push(built);
    }
  });

  if (applications.length === 0) {
    return {
      ok: false,
      error:
        'No valid applications found in JSON. Every entry must include "company" and "role".',
    };
  }

  return { ok: true, applications, warnings };
}

function escapeCsvCell(value) {
  if (
    value.includes('"') ||
    value.includes(',') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeToCsv(apps) {
  const headerLine = CSV_COLUMNS.join(',');
  const rows = apps.map((app) =>
    CSV_COLUMNS.map((col) => escapeCsvCell(String(app[col] ?? ''))).join(','),
  );
  return [headerLine, ...rows].join('\r\n');
}

export function parseCsvMatrix(text) {
  const input = text.replace(/^\uFEFF/, '');
  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          currentCell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') {
        i++;
      }
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else if (ch === '\n') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ''));
}

const HEADER_ALIASES = {
  company: 'company',
  organization: 'company',
  employer: 'company',
  role: 'role',
  title: 'role',
  position: 'role',
  'job title': 'role',
  stage: 'stage',
  status: 'stage',
  location: 'location',
  city: 'location',
  worktype: 'workType',
  'work type': 'workType',
  'work arrangement': 'workType',
  salary: 'salary',
  compensation: 'salary',
  applieddate: 'appliedDate',
  'applied date': 'appliedDate',
  date: 'appliedDate',
  joburl: 'jobUrl',
  'job url': 'jobUrl',
  url: 'jobUrl',
  link: 'jobUrl',
  notes: 'notes',
};

export function parseFromCsv(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: 'The selected CSV file is empty.' };
  }

  const matrix = parseCsvMatrix(trimmed);
  if (matrix.length < 2) {
    return {
      ok: false,
      error: 'CSV must include a header row and at least one application row.',
    };
  }

  const rawHeaders = matrix[0];
  const columnMap = rawHeaders.map((h) => {
    const key = h.trim().toLowerCase();
    return HEADER_ALIASES[key] ?? null;
  });

  if (!columnMap.includes('company') || !columnMap.includes('role')) {
    return {
      ok: false,
      error: 'CSV header must include both "company" and "role" columns.',
    };
  }

  const warnings = [];
  const applications = [];

  for (let rowIndex = 1; rowIndex < matrix.length; rowIndex++) {
    const row = matrix[rowIndex];
    const record = {};
    columnMap.forEach((field, colIndex) => {
      if (field) {
        record[field] = row[colIndex] ?? '';
      }
    });

    const built = buildApplicationFromObject(
      record,
      `Row ${rowIndex + 1}`,
      warnings,
    );
    if (built) {
      applications.push(built);
    }
  }

  if (applications.length === 0) {
    return {
      ok: false,
      error:
        'No valid application rows found in CSV. Every row must include company and role.',
    };
  }

  return { ok: true, applications, warnings };
}

export function mergeApplications(existing, incoming) {
  const result = [...existing];
  const byId = new Map();
  const bySignature = new Map();

  result.forEach((app, idx) => {
    byId.set(app.id, idx);
    bySignature.set(
      `${app.company.toLowerCase()}::${app.role.toLowerCase()}`,
      idx,
    );
  });

  let addedCount = 0;
  let updatedCount = 0;

  for (const item of incoming) {
    const sig = `${item.company.toLowerCase()}::${item.role.toLowerCase()}`;
    const existingIdx = byId.get(item.id) ?? bySignature.get(sig);

    if (existingIdx !== undefined) {
      result[existingIdx] = {
        ...item,
        id: result[existingIdx].id,
        createdAt: result[existingIdx].createdAt,
        updatedAt: new Date().toISOString(),
      };
      updatedCount++;
    } else {
      result.push(item);
      const newIdx = result.length - 1;
      byId.set(item.id, newIdx);
      bySignature.set(sig, newIdx);
      addedCount++;
    }
  }

  return { merged: result, addedCount, updatedCount };
}

export function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
