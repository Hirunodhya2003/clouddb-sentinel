-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- Backup Verification SQL: Compares primary schema vs isolated recovery test database

-- 1. Compare base table counts between production and recovery test database
SELECT
    TABLE_SCHEMA AS database_name,
    COUNT(*) AS base_table_count,
    COALESCE(SUM(TABLE_ROWS), 0) AS estimated_total_rows,
    ROUND(COALESCE(SUM(DATA_LENGTH + INDEX_LENGTH), 0) / 1024 / 1024, 2) AS total_size_mb
FROM information_schema.TABLES
WHERE TABLE_SCHEMA IN ('clouddb_sentinel', 'clouddb_sentinel_recovery_test')
  AND TABLE_TYPE = 'BASE TABLE'
GROUP BY TABLE_SCHEMA;

-- 2. Detect any missing tables in the recovery test database
SELECT
    prod.TABLE_NAME AS missing_table_in_recovery
FROM information_schema.TABLES prod
LEFT JOIN information_schema.TABLES rec
    ON prod.TABLE_NAME = rec.TABLE_NAME
   AND rec.TABLE_SCHEMA = 'clouddb_sentinel_recovery_test'
WHERE prod.TABLE_SCHEMA = 'clouddb_sentinel'
  AND prod.TABLE_TYPE = 'BASE TABLE'
  AND rec.TABLE_NAME IS NULL;

-- 3. Verify foreign key constraints count matches
SELECT
    CONSTRAINT_SCHEMA AS database_name,
    COUNT(*) AS foreign_key_count
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA IN ('clouddb_sentinel', 'clouddb_sentinel_recovery_test')
  AND CONSTRAINT_TYPE = 'FOREIGN KEY'
GROUP BY CONSTRAINT_SCHEMA;

-- 4. Verify triggers & routines were restored
SELECT
    TRIGGER_SCHEMA AS database_name,
    COUNT(*) AS trigger_count
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA IN ('clouddb_sentinel', 'clouddb_sentinel_recovery_test')
GROUP BY TRIGGER_SCHEMA;
