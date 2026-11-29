-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Module: Auditing, Backup & Recovery
-- Table: audit_logs (immutable database & application audit trail)

USE clouddb_sentinel;

CREATE TABLE IF NOT EXISTS audit_logs (
    audit_id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    table_name      VARCHAR(100)    NOT NULL,
    record_id       VARCHAR(64)     NOT NULL,
    action_type     ENUM('INSERT', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'BACKUP', 'RESTORE', 'CONFIG_CHANGE')
                                    NOT NULL,
    old_values      JSON            NULL,
    new_values      JSON            NULL,
    changed_by      INT             NULL,
    db_user         VARCHAR(100)    NOT NULL DEFAULT 'system',
    ip_address      VARCHAR(45)     NULL,
    user_agent      VARCHAR(255)    NULL,
    summary         VARCHAR(500)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (audit_id),
    INDEX idx_audit_table_action (table_name, action_type),
    INDEX idx_audit_record (table_name, record_id),
    INDEX idx_audit_changed_by (changed_by),
    INDEX idx_audit_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
