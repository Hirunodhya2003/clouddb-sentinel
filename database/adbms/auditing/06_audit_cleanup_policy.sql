-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel — Audit Archive Inspection Query (Read-Only)
-- Because audit_logs is immutable, older records are exported to cold archive storage
-- before any scheduled maintenance window.

USE clouddb_sentinel;

SELECT
    COUNT(*) AS events_older_than_365_days,
    MIN(created_at) AS oldest_event,
    MAX(created_at) AS newest_eligible_event
FROM audit_logs
WHERE created_at < DATE_SUB(NOW(), INTERVAL 365 DAY);
