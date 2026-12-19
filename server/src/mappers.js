function toIsoString(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

export function mapRowToMedia(row) {
  return {
    id: row.id,
    applicationId: row.application_id,
    fileName: row.file_name,
    mimeType: row.mime_type,
    fileSize: Number(row.file_size ?? 0),
    storageDriver: row.storage_driver === 's3' ? 's3' : 'local',
    createdAt: toIsoString(row.created_at),
    url: `/api/applications/${encodeURIComponent(row.application_id)}/media/${encodeURIComponent(row.id)}`,
  };
}

export function mapRowToApplication(row, media = []) {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    stage: row.stage,
    location: row.location ?? '',
    workType: row.work_type ?? '',
    salary: row.salary ?? '',
    appliedDate: row.applied_date ?? '',
    jobUrl: row.job_url ?? '',
    notes: row.notes ?? '',
    isSample: row.is_sample === 1 ? true : undefined,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
    media,
  };
}
