import crypto from 'node:crypto';
import { Router } from 'express';
import { formatMysqlError, pool } from '../db.js';
import { mapRowToApplication } from '../mappers.js';
import {
  isValidHttpUrl,
  normalizeStage,
  normalizeWorkType,
  validateApplicationInput,
} from '../validation.js';

export const applicationsRouter = Router();

applicationsRouter.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    res.status(503).json({ ok: false, error: formatMysqlError(error) });
  }
});

applicationsRouter.get('/applications', async (req, res, next) => {
  try {
    const stageParam =
      typeof req.query.stage === 'string' ? req.query.stage.trim() : '';
    const searchParam =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const whereClauses = [];
    const params = [];

    if (stageParam && stageParam !== 'all') {
      const normalized = normalizeStage(stageParam);
      if (!normalized) {
        res.status(400).json({ error: 'Invalid stage filter.' });
        return;
      }
      whereClauses.push('stage = ?');
      params.push(normalized);
    }

    if (searchParam) {
      whereClauses.push(
        '(company LIKE ? OR role LIKE ? OR location LIKE ? OR notes LIKE ?)',
      );
      const pattern = `%${searchParam}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT * FROM applications ${whereSql} ORDER BY updated_at DESC`,
      params,
    );

    res.json({ applications: rows.map(mapRowToApplication) });
  } catch (error) {
    next(error);
  }
});

applicationsRouter.post('/applications', async (req, res, next) => {
  try {
    const validation = validateApplicationInput(req.body);
    if (!validation.ok) {
      res.status(400).json({
        error: 'Validation failed.',
        details: validation.errors,
      });
      return;
    }

    const input = validation.value;
    const bodyId =
      typeof req.body?.id === 'string' ? req.body.id.trim().slice(0, 64) : '';
    const id = bodyId || crypto.randomUUID();

    await pool.query(
      `INSERT INTO applications
        (id, company, role, stage, location, work_type, salary, applied_date, job_url, notes, is_sample)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.company,
        input.role,
        input.stage,
        input.location,
        input.workType,
        input.salary,
        input.appliedDate,
        input.jobUrl,
        input.notes,
        input.isSample ? 1 : 0,
      ],
    );

    const [rows] = await pool.query('SELECT * FROM applications WHERE id = ?', [
      id,
    ]);

    res.status(201).json({ application: mapRowToApplication(rows[0]) });
  } catch (error) {
    next(error);
  }
});

applicationsRouter.put('/applications/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id ?? '').trim();
    const validation = validateApplicationInput(req.body);
    if (!validation.ok) {
      res.status(400).json({
        error: 'Validation failed.',
        details: validation.errors,
      });
      return;
    }

    const input = validation.value;
    const [result] = await pool.query(
      `UPDATE applications
       SET company = ?, role = ?, stage = ?, location = ?, work_type = ?,
           salary = ?, applied_date = ?, job_url = ?, notes = ?, is_sample = 0
       WHERE id = ?`,
      [
        input.company,
        input.role,
        input.stage,
        input.location,
        input.workType,
        input.salary,
        input.appliedDate,
        input.jobUrl,
        input.notes,
        id,
      ],
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const [rows] = await pool.query('SELECT * FROM applications WHERE id = ?', [
      id,
    ]);

    res.json({ application: mapRowToApplication(rows[0]) });
  } catch (error) {
    next(error);
  }
});

applicationsRouter.patch('/applications/:id/stage', async (req, res, next) => {
  try {
    const id = String(req.params.id ?? '').trim();
    const nextStage = normalizeStage(req.body?.stage);
    if (!nextStage) {
      res.status(400).json({
        error:
          'Stage must be one of: wishlist, applied, interview, offer, rejected.',
      });
      return;
    }

    const [result] = await pool.query(
      'UPDATE applications SET stage = ? WHERE id = ?',
      [nextStage, id],
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const [rows] = await pool.query('SELECT * FROM applications WHERE id = ?', [
      id,
    ]);

    res.json({ application: mapRowToApplication(rows[0]) });
  } catch (error) {
    next(error);
  }
});

/* Registered before DELETE /applications/:id so "/samples" is matched explicitly */
applicationsRouter.delete('/applications/samples', async (_req, res, next) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM applications WHERE is_sample = 1',
    );
    res.json({ deletedCount: result.affectedRows });
  } catch (error) {
    next(error);
  }
});

applicationsRouter.delete('/applications/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id ?? '').trim();
    const [result] = await pool.query('DELETE FROM applications WHERE id = ?', [
      id,
    ]);

    if (result.affectedRows === 0) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    res.json({ deletedId: id });
  } catch (error) {
    next(error);
  }
});

applicationsRouter.post('/applications/import', async (req, res, next) => {
  const mode = req.body?.mode === 'replace' ? 'replace' : 'merge';

  if (!Array.isArray(req.body?.applications) || req.body.applications.length === 0) {
    res.status(400).json({
      error: 'Import payload must include a non-empty applications array.',
    });
    return;
  }

  const warnings = [];
  const normalizedItems = [];

  req.body.applications.forEach((rawItem, idx) => {
    if (!rawItem || typeof rawItem !== 'object') {
      warnings.push(`Entry ${idx + 1}: skipped because it is not an object.`);
      return;
    }
    const company =
      typeof rawItem.company === 'string'
        ? rawItem.company.trim().slice(0, 255)
        : '';
    const role =
      typeof rawItem.role === 'string' ? rawItem.role.trim().slice(0, 255) : '';
    if (!company || !role) {
      warnings.push(`Entry ${idx + 1}: skipped because company or role is missing.`);
      return;
    }

    const stage = normalizeStage(rawItem.stage) ?? 'wishlist';
    const rawUrl = typeof rawItem.jobUrl === 'string' ? rawItem.jobUrl.trim() : '';
    const jobUrl = isValidHttpUrl(rawUrl) ? rawUrl.slice(0, 2048) : '';

    normalizedItems.push({
      id:
        typeof rawItem.id === 'string' && rawItem.id.trim()
          ? rawItem.id.trim().slice(0, 64)
          : crypto.randomUUID(),
      company,
      role,
      stage,
      location:
        typeof rawItem.location === 'string'
          ? rawItem.location.trim().slice(0, 255)
          : '',
      workType: normalizeWorkType(rawItem.workType),
      salary:
        typeof rawItem.salary === 'string'
          ? rawItem.salary.trim().slice(0, 120)
          : '',
      appliedDate:
        typeof rawItem.appliedDate === 'string'
          ? rawItem.appliedDate.trim().slice(0, 20)
          : '',
      jobUrl,
      notes: typeof rawItem.notes === 'string' ? rawItem.notes.trim() : '',
      isSample: rawItem.isSample === true ? 1 : 0,
    });
  });

  if (normalizedItems.length === 0) {
    res.status(400).json({
      error: 'No valid applications found to import.',
    });
    return;
  }

  const conn = await pool.getConnection().catch((err) => {
    next(err);
    return null;
  });
  if (!conn) return;

  try {
    await conn.beginTransaction();

    let addedCount = 0;
    let updatedCount = 0;

    if (mode === 'replace') {
      await conn.query('DELETE FROM applications');
      for (const item of normalizedItems) {
        await conn.query(
          `INSERT INTO applications
            (id, company, role, stage, location, work_type, salary, applied_date, job_url, notes, is_sample)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.company,
            item.role,
            item.stage,
            item.location,
            item.workType,
            item.salary,
            item.appliedDate,
            item.jobUrl,
            item.notes,
            item.isSample,
          ],
        );
        addedCount++;
      }
    } else {
      const [existingRows] = await conn.query(
        'SELECT id, company, role FROM applications',
      );
      const byId = new Map();
      const bySignature = new Map();

      for (const row of existingRows) {
        byId.set(row.id, row.id);
        bySignature.set(
          `${row.company.toLowerCase()}::${row.role.toLowerCase()}`,
          row.id,
        );
      }

      for (const item of normalizedItems) {
        const sig = `${item.company.toLowerCase()}::${item.role.toLowerCase()}`;
        const matchedId = byId.get(item.id) ?? bySignature.get(sig);

        if (matchedId) {
          await conn.query(
            `UPDATE applications
             SET company = ?, role = ?, stage = ?, location = ?, work_type = ?,
                 salary = ?, applied_date = ?, job_url = ?, notes = ?, is_sample = ?
             WHERE id = ?`,
            [
              item.company,
              item.role,
              item.stage,
              item.location,
              item.workType,
              item.salary,
              item.appliedDate,
              item.jobUrl,
              item.notes,
              item.isSample,
              matchedId,
            ],
          );
          updatedCount++;
        } else {
          await conn.query(
            `INSERT INTO applications
              (id, company, role, stage, location, work_type, salary, applied_date, job_url, notes, is_sample)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              item.id,
              item.company,
              item.role,
              item.stage,
              item.location,
              item.workType,
              item.salary,
              item.appliedDate,
              item.jobUrl,
              item.notes,
              item.isSample,
            ],
          );
          byId.set(item.id, item.id);
          bySignature.set(sig, item.id);
          addedCount++;
        }
      }
    }

    const [finalRows] = await conn.query(
      'SELECT * FROM applications ORDER BY updated_at DESC',
    );
    await conn.commit();

    res.json({
      applications: finalRows.map(mapRowToApplication),
      addedCount,
      updatedCount,
      warnings,
    });
  } catch (error) {
    await conn.rollback().catch(() => {});
    next(error);
  } finally {
    conn.release();
  }
});
