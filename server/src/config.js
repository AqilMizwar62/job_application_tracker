import dotenv from 'dotenv';

dotenv.config();

const parsedPort = Number(process.env.PORT ?? 4000);
const parsedDbPort = Number(process.env.DB_PORT ?? 3306);
const rawStorageDriver = (process.env.STORAGE_DRIVER ?? 'local').trim().toLowerCase();
const rawCorsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const corsOrigins = rawCorsOrigin
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

export const config = {
  port: Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 4000,
  corsOrigins: corsOrigins.length > 0 ? corsOrigins : ['http://localhost:5173'],
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number.isFinite(parsedDbPort) && parsedDbPort > 0 ? parsedDbPort : 3306,
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'job_application_tracker',
    ssl: String(process.env.DB_SSL ?? 'false').trim().toLowerCase() === 'true',
  },
  storage: {
    driver: rawStorageDriver === 's3' ? 's3' : 'local',
    awsRegion: process.env.AWS_REGION ?? 'ap-southeast-1',
    s3Bucket: (process.env.AWS_S3_BUCKET ?? '').trim(),
  },
};
