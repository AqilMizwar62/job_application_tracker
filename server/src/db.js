import mysql from 'mysql2/promise';
import { config } from './config.js';

const sslOption = config.db.ssl
  ? { minVersion: 'TLSv1.2', rejectUnauthorized: false }
  : undefined;

export const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  ssl: sslOption,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export function formatMysqlError(error) {
  const code = error?.code ?? '';

  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'ETIMEDOUT') {
    return `Cannot reach MySQL at ${config.db.host}:${config.db.port}. Start your MySQL server and verify DB_HOST/DB_PORT in server/.env.`;
  }

  if (code === 'ER_ACCESS_DENIED_ERROR') {
    return `MySQL rejected login for user "${config.db.user}". Update DB_USER and DB_PASSWORD in server/.env.`;
  }

  if (code === 'ER_BAD_DB_ERROR') {
    return `Database "${config.db.database}" does not exist yet. Run server/schema.sql or restart the API server once MySQL is running.`;
  }

  if (code === 'ER_NO_SUCH_TABLE') {
    return `Required table is missing in "${config.db.database}". Run server/schema.sql to create it.`;
  }

  return error?.message || 'Unexpected MySQL database error.';
}

export async function initDatabase() {
  try {
    const bootstrapConn = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      ssl: sslOption,
    });

    try {
      const safeDbName = config.db.database.replace(/`/g, '');
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
      await bootstrapConn.query(`USE \`${safeDbName}\``);
      await bootstrapConn.query(`
        CREATE TABLE IF NOT EXISTS applications (
          id VARCHAR(64) PRIMARY KEY,
          company VARCHAR(255) NOT NULL,
          role VARCHAR(255) NOT NULL,
          stage ENUM('wishlist', 'applied', 'interview', 'offer', 'rejected') NOT NULL DEFAULT 'wishlist',
          location VARCHAR(255) NOT NULL DEFAULT '',
          work_type ENUM('', 'remote', 'hybrid', 'onsite') NOT NULL DEFAULT '',
          salary VARCHAR(120) NOT NULL DEFAULT '',
          applied_date VARCHAR(20) NOT NULL DEFAULT '',
          job_url VARCHAR(2048) NOT NULL DEFAULT '',
          notes TEXT NOT NULL,
          is_sample TINYINT(1) NOT NULL DEFAULT 0,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          INDEX idx_applications_stage (stage),
          INDEX idx_applications_updated_at (updated_at)
        )
      `);
      await bootstrapConn.query(`
        CREATE TABLE IF NOT EXISTS application_media (
          id VARCHAR(64) PRIMARY KEY,
          application_id VARCHAR(64) NOT NULL,
          file_name VARCHAR(255) NOT NULL,
          mime_type VARCHAR(120) NOT NULL,
          file_size INT UNSIGNED NOT NULL,
          storage_driver ENUM('local', 's3') NOT NULL DEFAULT 'local',
          storage_key VARCHAR(512) NOT NULL,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          INDEX idx_media_application_id (application_id),
          CONSTRAINT fk_media_application
            FOREIGN KEY (application_id) REFERENCES applications(id)
            ON DELETE CASCADE
        )
      `);
    } finally {
      await bootstrapConn.end();
    }

    return { ok: true };
  } catch (error) {
    return { ok: false, message: formatMysqlError(error) };
  }
}
