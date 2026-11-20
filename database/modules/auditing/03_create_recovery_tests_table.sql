-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Module: Auditing, Backup & Recovery
-- Table: recovery_tests (tracks isolated test-database restore validations)

USE clouddb_sentinel;

CREATE TABLE IF NOT EXISTS recovery_tests (
    recovery_test_id   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    backup_id          BIGINT UNSIGNED NOT NULL,
    test_database_name VARCHAR(100)    NOT NULL DEFAULT 'clouddb_sentinel_recovery_test',
    status             ENUM('PENDING', 'RUNNING', 'PASSED', 'FAILED')
                                       NOT NULL DEFAULT 'PENDING',
    tables_verified    INT UNSIGNED    NOT NULL DEFAULT 0,
    rows_verified      BIGINT UNSIGNED NOT NULL DEFAULT 0,
    checksum_matched   BOOLEAN         NOT NULL DEFAULT FALSE,
    duration_seconds   DECIMAL(10,3)   NOT NULL DEFAULT 0.000,
    executed_by        INT             NULL,
    started_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at       DATETIME        NULL,
    validation_report  JSON            NULL,
    error_message      TEXT            NULL,
    created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (recovery_test_id),
    INDEX idx_recovery_backup_id (backup_id),
    INDEX idx_recovery_status (status),
    INDEX idx_recovery_started_at (started_at),
    INDEX idx_recovery_executed_by (executed_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
