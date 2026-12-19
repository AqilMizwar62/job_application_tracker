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
    response = await fetch(url, {
      ...init,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      'Cannot reach the Express.js API server at http://localhost:4000. Make sure both the backend and MySQL are running (npm run dev).',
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
  return data.applications;
}

export async function createApplication(input) {
  const data = await requestJson('/api/applications', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.application;
}

export async function updateApplication(id, input) {
  const data = await requestJson(`/api/applications/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return data.application;
}

export async function updateApplicationStage(id, stage) {
  const data = await requestJson(
    `/api/applications/${encodeURIComponent(id)}/stage`,
    {
      method: 'PATCH',
      body: JSON.stringify({ stage }),
    },
  );
  return data.application;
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
  return data.media;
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
  return requestJson('/api/applications/import', {
    method: 'POST',
    body: JSON.stringify({ mode, applications }),
  });
}
