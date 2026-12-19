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

export function isValidHttpUrl(value) {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateApplicationInput(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      errors: { body: 'Request body must be a JSON object.' },
    };
  }

  const errors = {};
  const company = typeof raw.company === 'string' ? raw.company.trim() : '';
  const role = typeof raw.role === 'string' ? raw.role.trim() : '';

  if (!company) {
    errors.company = 'Company is required.';
  } else if (company.length > 255) {
    errors.company = 'Company must be 255 characters or fewer.';
  }

  if (!role) {
    errors.role = 'Role title is required.';
  } else if (role.length > 255) {
    errors.role = 'Role title must be 255 characters or fewer.';
  }

  let stage = 'wishlist';
  if (raw.stage !== undefined && raw.stage !== null && String(raw.stage).trim() !== '') {
    const normalized = normalizeStage(raw.stage);
    if (!normalized) {
      errors.stage = 'Stage must be one of: wishlist, applied, interview, offer, rejected.';
    } else {
      stage = normalized;
    }
  }

  const jobUrl = typeof raw.jobUrl === 'string' ? raw.jobUrl.trim() : '';
  if (jobUrl && !isValidHttpUrl(jobUrl)) {
    errors.jobUrl = 'Job URL must start with http:// or https://.';
  } else if (jobUrl.length > 2048) {
    errors.jobUrl = 'Job URL must be 2048 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      company,
      role,
      stage,
      location:
        typeof raw.location === 'string' ? raw.location.trim().slice(0, 255) : '',
      workType: normalizeWorkType(raw.workType),
      salary:
        typeof raw.salary === 'string' ? raw.salary.trim().slice(0, 120) : '',
      appliedDate:
        typeof raw.appliedDate === 'string' ? raw.appliedDate.trim().slice(0, 20) : '',
      jobUrl,
      notes: typeof raw.notes === 'string' ? raw.notes.trim() : '',
      isSample: raw.isSample === true,
    },
  };
}
