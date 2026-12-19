const API_BASE = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');

export function resolveApiUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return API_BASE ? `${API_BASE}${path}` : path;
}

function normalizeMediaItem(item) {
  if (!item || typeof item !== 'object') return item;
  return {
    ...item,
    url: resolveApiUrl(item.url),
  };
}

function normalizeApplication(app) {
  if (!app || typeof app !== 'object') return app;
  const mediaList = Array.isArray(app.media) ? app.media : [];
  return {
    ...app,
    media: mediaList.map(normalizeMediaItem),
  };
}

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function requestJson(url, init) {
  let response;
  const isFormData = init?.body instanceof FormData;
  try {
    response = await fetch(resolveApiUrl(url), {
      ...init,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      'Cannot reach the Express.js API server. Make sure both the backend and MySQL are running.',
      0,
    );
  }

  let body = {};
  try {
    body = await response.json();
  } catch {
    body = {};
  }

  if (!response.ok) {
    const message =
      typeof body.error === 'string' && body.error.trim()
        ? body.error
        : `Request failed with status ${response.status}.`;
    const details =
      body.details && typeof body.details === 'object' ? body.details : undefined;
    throw new ApiError(message, response.status, details);
  }

  return body;
}

export async function fetchApplications() {
  const data = await requestJson('/api/applications');
  return (data.applications ?? []).map(normalizeApplication);
}

export async function createApplication(input) {
  const data = await requestJson('/api/applications', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return normalizeApplication(data.application);
}

export async function updateApplication(id, input) {
  const data = await requestJson(`/api/applications/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return normalizeApplication(data.application);
}

export async function updateApplicationStage(id, stage) {
  const data = await requestJson(
    `/api/applications/${encodeURIComponent(id)}/stage`,
    {
      method: 'PATCH',
      body: JSON.stringify({ stage }),
    },
  );
  return normalizeApplication(data.application);
}

export async function deleteApplication(id) {
  await requestJson(`/api/applications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function uploadApplicationMedia(applicationId, files) {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  const data = await requestJson(
    `/api/applications/${encodeURIComponent(applicationId)}/media`,
    {
      method: 'POST',
      body: formData,
    },
  );
  return (data.media ?? []).map(normalizeMediaItem);
}

export async function deleteApplicationMedia(applicationId, mediaId) {
  await requestJson(
    `/api/applications/${encodeURIComponent(applicationId)}/media/${encodeURIComponent(mediaId)}`,
    { method: 'DELETE' },
  );
}

export async function clearSampleApplications() {
  const data = await requestJson('/api/applications/samples', {
    method: 'DELETE',
  });
  return data.deletedCount;
}

export async function importApplicationsToApi(applications, mode) {
  const data = await requestJson('/api/applications/import', {
    method: 'POST',
    body: JSON.stringify({ mode, applications }),
  });
  return {
    ...data,
    applications: (data.applications ?? []).map(normalizeApplication),
  };
}
