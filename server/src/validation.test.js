import { describe, expect, it } from 'vitest';
import { mapRowToApplication, mapRowToMedia } from './mappers.js';
import { isAllowedMediaType, sanitizeFileName } from './storage.js';
import {
  isValidHttpUrl,
  normalizeStage,
  validateApplicationInput,
} from './validation.js';

describe('server validation and mappers', () => {
  it('validates a complete application input', () => {
    const result = validateApplicationInput({
      company: ' Northwind Press ',
      role: ' Product Designer ',
      stage: 'INTERVIEW',
      workType: 'hybrid',
      location: 'Austin, TX',
      salary: '120,000',
      appliedDate: '2026-12-10',
      jobUrl: 'https://example.com/jobs/1',
      notes: 'Panel scheduled',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.company).toBe('Northwind Press');
    expect(result.value.role).toBe('Product Designer');
    expect(result.value.stage).toBe('interview');
    expect(result.value.workType).toBe('hybrid');
  });

  it('rejects missing company/role and invalid URL', () => {
    const result = validateApplicationInput({
      company: '',
      role: '   ',
      jobUrl: 'ftp://invalid.local/job',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.company).toBeDefined();
    expect(result.errors.role).toBeDefined();
    expect(result.errors.jobUrl).toBeDefined();
  });

  it('normalizes stages and URL checks', () => {
    expect(normalizeStage('  Offer ')).toBe('offer');
    expect(normalizeStage('unknown')).toBeNull();
    expect(isValidHttpUrl('https://example.com')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
  });

  it('maps MySQL row fields into camelCase application object', () => {
    const row = {
      id: 'app-123',
      company: 'Harbor Systems',
      role: 'Frontend Engineer',
      stage: 'applied',
      location: 'Remote',
      work_type: 'remote',
      salary: '130,000',
      applied_date: '2026-12-01',
      job_url: 'https://example.com/1',
      notes: 'Sent portfolio',
      is_sample: 1,
      created_at: new Date('2026-12-01T10:00:00.000Z'),
      updated_at: new Date('2026-12-02T12:00:00.000Z'),
    };

    const mapped = mapRowToApplication(row);
    expect(mapped.workType).toBe('remote');
    expect(mapped.appliedDate).toBe('2026-12-01');
    expect(mapped.jobUrl).toBe('https://example.com/1');
    expect(mapped.isSample).toBe(true);
    expect(mapped.media).toEqual([]);
    expect(mapped.createdAt).toBe('2026-12-01T10:00:00.000Z');
  });

  it('sanitizes uploaded filenames and validates allowed MIME types', () => {
    expect(sanitizeFileName('../../company logo (final).png')).toBe(
      'company_logo_final_.png',
    );
    expect(isAllowedMediaType('image/png')).toBe(true);
    expect(isAllowedMediaType('application/pdf')).toBe(true);
    expect(isAllowedMediaType('application/x-msdownload')).toBe(false);
  });

  it('maps media rows with safe API download URLs', () => {
    const mapped = mapRowToMedia({
      id: 'media-1',
      application_id: 'app-123',
      file_name: 'company-brochure.pdf',
      mime_type: 'application/pdf',
      file_size: 45120,
      storage_driver: 's3',
      created_at: new Date('2026-12-19T10:00:00.000Z'),
    });

    expect(mapped.storageDriver).toBe('s3');
    expect(mapped.fileSize).toBe(45120);
    expect(mapped.url).toBe('/api/applications/app-123/media/media-1');
  });
});
