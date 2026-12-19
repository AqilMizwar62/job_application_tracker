function toIsoString(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

export function mapRowToApplication(row) {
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
  };
}
