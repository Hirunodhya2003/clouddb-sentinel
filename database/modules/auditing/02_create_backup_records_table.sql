-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Module: Auditing, Backup & Recovery
-- Table: backup_records (tracks scheduled and on-demand MySQL backups)

USE clouddb_sentinel;

CREATE TABLE IF NOT EXISTS backup_records (
    backup_id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    backup_name      VARCHAR(150)    NOT NULL,
    backup_type      ENUM('FULL', 'INCREMENTAL', 'SCHEMA_ONLY', 'PRE_DEPLOYMENT')
                                     NOT NULL DEFAULT 'FULL',
    database_name    VARCHAR(100)    NOT NULL DEFAULT 'clouddb_sentinel',
    file_path        VARCHAR(500)    NOT NULL,
    file_size_bytes  BIGINT UNSIGNED NOT NULL DEFAULT 0,
    checksum_sha256  CHAR(64)        NULL,
    compression      VARCHAR(20)     NOT NULL DEFAULT 'gzip',
    status           ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'VERIFIED')
                                     NOT NULL DEFAULT 'PENDING',
    initiated_by     INT             NULL,
    started_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at     DATETIME        NULL,
    notes            TEXT            NULL,
    created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (backup_id),
    UNIQUE KEY uq_backup_name (backup_name),
    INDEX idx_backup_status (status),
    INDEX idx_backup_type (backup_type),
    INDEX idx_backup_started_at (started_at),
    INDEX idx_backup_initiated_by (initiated_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
