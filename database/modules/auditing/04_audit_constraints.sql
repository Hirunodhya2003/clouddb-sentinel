-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Module: Auditing, Backup & Recovery
-- Constraints & Immutability Guards for audit_logs, backup_records, recovery_tests

USE clouddb_sentinel;

-- Foreign key: audit_logs.changed_by -> users.user_id
ALTER TABLE audit_logs
    ADD CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (changed_by) REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    ADD CONSTRAINT chk_audit_table_name
        CHECK (CHAR_LENGTH(TRIM(table_name)) > 0),
    ADD CONSTRAINT chk_audit_record_id
        CHECK (CHAR_LENGTH(TRIM(record_id)) > 0);

-- Foreign key & checks: backup_records
ALTER TABLE backup_records
    ADD CONSTRAINT fk_backup_records_user
        FOREIGN KEY (initiated_by) REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    ADD CONSTRAINT chk_backup_name_nonempty
        CHECK (CHAR_LENGTH(TRIM(backup_name)) > 0),
    ADD CONSTRAINT chk_backup_file_path_nonempty
        CHECK (CHAR_LENGTH(TRIM(file_path)) > 0),
    ADD CONSTRAINT chk_backup_completed_after_start
        CHECK (completed_at IS NULL OR completed_at >= started_at);

-- Foreign keys & checks: recovery_tests
ALTER TABLE recovery_tests
    ADD CONSTRAINT fk_recovery_tests_backup
        FOREIGN KEY (backup_id) REFERENCES backup_records(backup_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    ADD CONSTRAINT fk_recovery_tests_user
        FOREIGN KEY (executed_by) REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    ADD CONSTRAINT chk_recovery_duration_nonneg
        CHECK (duration_seconds >= 0),
    ADD CONSTRAINT chk_recovery_completed_after_start
        CHECK (completed_at IS NULL OR completed_at >= started_at);

-- Immutability triggers: audit_logs is append-only (tamper-evident)
DROP TRIGGER IF EXISTS trg_audit_logs_prevent_update;
DROP TRIGGER IF EXISTS trg_audit_logs_prevent_delete;

DELIMITER $$

CREATE TRIGGER trg_audit_logs_prevent_update
BEFORE UPDATE ON audit_logs
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Audit log records are immutable and cannot be modified.';
END$$

CREATE TRIGGER trg_audit_logs_prevent_delete
BEFORE DELETE ON audit_logs
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Audit log records are immutable and cannot be deleted.';
END$$

DELIMITER ;
