-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Integration Test: Auditing, Backup Records & Recovery Tests Schema

USE clouddb_sentinel;

-- 1. Verify tables exist
SELECT TABLE_NAME, ENGINE, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'clouddb_sentinel'
  AND TABLE_NAME IN ('audit_logs', 'backup_records', 'recovery_tests')
ORDER BY TABLE_NAME;

-- 2. Test full lifecycle inside a transaction (clean rollback)
START TRANSACTION;

INSERT INTO backup_records (
    backup_name, backup_type, database_name, file_path,
    file_size_bytes, checksum_sha256, compression, status,
    started_at, completed_at, notes
)
VALUES (
    'test_sp_apparel_backup_001',
    'FULL',
    'clouddb_sentinel',
    '/var/backups/clouddb/test_sp_apparel_backup_001.sql.gz',
    245760,
    REPEAT('a', 64),
    'gzip',
    'COMPLETED',
    NOW(),
    NOW(),
    'Automated integration test backup record'
);

SET @test_backup_id = LAST_INSERT_ID();

INSERT INTO recovery_tests (
    backup_id, test_database_name, status, tables_verified,
    rows_verified, checksum_matched, duration_seconds,
    started_at, completed_at, validation_report
)
VALUES (
    @test_backup_id,
    'clouddb_sentinel_recovery_test',
    'PASSED',
    18,
    4250,
    TRUE,
    0.842,
    NOW(),
    NOW(),
    JSON_OBJECT('result', 'ok', 'missing_tables', JSON_ARRAY())
);

-- Verify join integrity
SELECT
    br.backup_name,
    br.status AS backup_status,
    rt.status AS recovery_status,
    rt.tables_verified,
    rt.checksum_matched
FROM backup_records br
JOIN recovery_tests rt ON rt.backup_id = br.backup_id
WHERE br.backup_id = @test_backup_id;

ROLLBACK;
