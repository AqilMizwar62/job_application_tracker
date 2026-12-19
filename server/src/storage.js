import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_ROOT = path.resolve(__dirname, '..', 'uploads');

export const MAX_MEDIA_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_MEDIA_FILES_PER_REQUEST = 5;

export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

let cachedS3Client = null;

function getS3Client() {
  if (!cachedS3Client) {
    cachedS3Client = new S3Client({ region: config.storage.awsRegion });
  }
  return cachedS3Client;
}

export function isAllowedMediaType(mimeType) {
  if (typeof mimeType !== 'string') return false;
  return ALLOWED_MIME_TYPES.has(mimeType.trim().toLowerCase());
}

export function sanitizeFileName(name) {
  const base = path.basename(String(name || 'file'));
  const cleaned = base
    .replace(/[^a-zA-Z0-9._ -]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^\.+/, '');
  const trimmed = cleaned.slice(0, 120);
  return trimmed || 'file';
}

function resolveLocalPath(storageKey) {
  const resolved = path.resolve(LOCAL_UPLOADS_ROOT, storageKey);
  if (!resolved.startsWith(LOCAL_UPLOADS_ROOT + path.sep)) {
    throw new Error('Invalid local storage path.');
  }
  return resolved;
}

export async function uploadMediaFile({
  applicationId,
  originalName,
  mimeType,
  buffer,
}) {
  const safeAppId = String(applicationId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeName = sanitizeFileName(originalName);
  const storageKey = `applications/${safeAppId}/${crypto.randomUUID()}-${safeName}`;

  if (config.storage.driver === 's3') {
    if (!config.storage.s3Bucket) {
      throw new Error(
        'STORAGE_DRIVER is set to "s3", but AWS_S3_BUCKET is empty in server/.env.',
      );
    }

    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: config.storage.s3Bucket,
        Key: storageKey,
        Body: buffer,
        ContentType: mimeType,
      }),
    );

    return { storageDriver: 's3', storageKey };
  }

  const targetPath = resolveLocalPath(storageKey);
  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  await fsp.writeFile(targetPath, buffer);
  return { storageDriver: 'local', storageKey };
}

export async function deleteMediaFile({ storageDriver, storageKey }) {
  if (!storageKey) return;

  if (storageDriver === 's3') {
    if (!config.storage.s3Bucket) return;
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: config.storage.s3Bucket,
        Key: storageKey,
      }),
    );
    return;
  }

  try {
    const targetPath = resolveLocalPath(storageKey);
    await fsp.unlink(targetPath);
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      throw err;
    }
  }
}

export async function sendMediaFile(res, mediaRow) {
  if (mediaRow.storage_driver === 's3') {
    if (!config.storage.s3Bucket) {
      res.status(500).json({
        error: 'AWS_S3_BUCKET is not configured in server/.env.',
      });
      return;
    }
    const client = getS3Client();
    const command = new GetObjectCommand({
      Bucket: config.storage.s3Bucket,
      Key: mediaRow.storage_key,
    });
    const signedUrl = await getSignedUrl(client, command, { expiresIn: 300 });
    res.redirect(302, signedUrl);
    return;
  }

  const targetPath = resolveLocalPath(mediaRow.storage_key);
  if (!fs.existsSync(targetPath)) {
    res.status(404).json({ error: 'Stored file was not found on disk.' });
    return;
  }

  const safeHeaderName = sanitizeFileName(mediaRow.file_name);
  res.setHeader('Content-Type', mediaRow.mime_type || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename="${safeHeaderName}"`);
  fs.createReadStream(targetPath).pipe(res);
}
