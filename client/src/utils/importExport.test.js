import { describe, expect, it } from 'vitest';
import {
  mergeApplications,
  parseFromCsv,
  parseFromJson,
  serializeToCsv,
  serializeToJson,
} from './importExport.js';

const sampleApp = {
  id: 'app-1',
  company: 'Acme, Inc.',
  role: 'Staff "Frontend" Engineer',
  stage: 'interview',
  location: 'Austin, TX',
  workType: 'hybrid',
  salary: '140,000 - 160,000',
  appliedDate: '2026-12-01',
  jobUrl: 'https://example.com/jobs/1',
  notes: 'Line one\nLine two with, comma and "quotes"',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-02T10:00:00.000Z',
};

describe('importExport', () => {
  it('round-trips applications through JSON export and import', () => {
    const json = serializeToJson([sampleApp]);
    const parsed = parseFromJson(json);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.applications).toHaveLength(1);
    expect(parsed.applications[0].company).toBe('Acme, Inc.');
    expect(parsed.applications[0].stage).toBe('interview');
    expect(parsed.warnings).toHaveLength(0);
  });

  it('rejects malformed JSON with a clear error', () => {
    const parsed = parseFromJson('{not valid json');
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error).toContain('valid JSON');
  });

  it('round-trips complex CSV cells containing commas, quotes, and newlines', () => {
    const csv = serializeToCsv([sampleApp]);
    const parsed = parseFromCsv(csv);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.applications).toHaveLength(1);
    expect(parsed.applications[0].company).toBe('Acme, Inc.');
    expect(parsed.applications[0].role).toBe('Staff "Frontend" Engineer');
    expect(parsed.applications[0].notes).toBe(
      'Line one\nLine two with, comma and "quotes"',
    );
    expect(parsed.applications[0].workType).toBe('hybrid');
  });

  it('normalizes case-insensitive CSV headers and unknown stages with warnings', () => {
    const csv = [
      'Company,Job Title,Status,URL',
      'Northwind,Designer,INTERVIEW,https://example.com/role',
      'Harbor,Engineer,Phone Screen,not-a-url',
    ].join('\n');

    const parsed = parseFromCsv(csv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.applications).toHaveLength(2);
    expect(parsed.applications[0].stage).toBe('interview');
    expect(parsed.applications[1].stage).toBe('wishlist');
    expect(parsed.applications[1].jobUrl).toBe('');
    expect(parsed.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it('errors when CSV lacks required company or role columns', () => {
    const parsed = parseFromCsv('Company,Stage\nNorthwind,applied');
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error).toContain('company');
    expect(parsed.error).toContain('role');
  });

  it('merges incoming applications by id or company+role signature', () => {
    const incoming = [
      { ...sampleApp, stage: 'offer' },
      {
        ...sampleApp,
        id: 'app-2',
        company: 'Beta Co',
        role: 'UI Engineer',
        stage: 'applied',
      },
    ];

    const { merged, addedCount, updatedCount } = mergeApplications(
      [sampleApp],
      incoming,
    );
    expect(merged).toHaveLength(2);
    expect(updatedCount).toBe(1);
    expect(addedCount).toBe(1);
    expect(merged[0].stage).toBe('offer');
  });
});
