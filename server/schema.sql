CREATE DATABASE IF NOT EXISTS job_application_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE job_application_tracker;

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
);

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
);
