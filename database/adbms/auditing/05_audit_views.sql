-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel — Read-Only Audit Summary Views

USE clouddb_sentinel;

CREATE OR REPLACE VIEW vw_audit_daily_summary AS
SELECT
    DATE(created_at) AS audit_date,
    table_name,
    action_type,
    COUNT(*) AS total_events
FROM audit_logs
GROUP BY DATE(created_at), table_name, action_type;

CREATE OR REPLACE VIEW vw_audit_security_events AS
SELECT
    audit_id,
    table_name,
    record_id,
    action_type,
    changed_by,
    db_user,
    ip_address,
    summary,
    created_at
FROM audit_logs
WHERE action_type IN ('LOGIN', 'LOGOUT', 'BACKUP', 'RESTORE', 'CONFIG_CHANGE')
   OR table_name = 'users'
ORDER BY created_at DESC;
