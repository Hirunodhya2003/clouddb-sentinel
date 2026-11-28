<!-- Owner: Member 10 -->
# ADBMS Backup & Recovery Strategy — S.P. Apparels Ltd. (CloudDB Sentinel)

## 1. Architecture
S.P. Apparel's production inventory database (`clouddb_sentinel`) is paired with an isolated recovery validation instance (`clouddb_sentinel_recovery_test`) in `docker-compose.yml`.

## 2. Tables
- `backup_records` (`database/modules/auditing/02_create_backup_records_table.sql`): Stores archive metadata, type (`FULL`, `INCREMENTAL`, `SCHEMA_ONLY`, `PRE_DEPLOYMENT`), byte size, SHA-256 digest, and status (`PENDING`, `IN_PROGRESS`, `COMPLETED`, `FAILED`, `VERIFIED`).
- `recovery_tests` (`database/modules/auditing/03_create_recovery_tests_table.sql`): Stores isolated restore validation results (`PASSED` / `FAILED`), tables verified, rows verified, checksum match flag, duration, and JSON validation report.

## 3. Operational Scripts
- `database/adbms/backup_recovery/backup_database.sh`: Runs consistent InnoDB `mysqldump --single-transaction --routines --triggers --events`, compresses with `gzip -9`, generates `.sha256`, registers the record, and prunes archives older than `BACKUP_RETENTION_DAYS`.
- `database/adbms/backup_recovery/restore_database.sh`: Verifies SHA-256 integrity, recreates the isolated recovery database, and restores the archive.
- `database/adbms/backup_recovery/verify_backup.sql` & `recovery_testing.sql`: Compares table counts, foreign keys, and triggers between primary and restored databases.

## 4. API & UI
- `GET /api/v1/backups`, `POST /api/v1/backups`, `GET /api/v1/backups/{id}`, `POST /api/v1/backups/{id}/restore-test`
- `GET /api/v1/recovery-tests`, `GET /api/v1/recovery-tests/{id}`, `POST /api/v1/recovery-tests`
- Protected by JWT Bearer + `MANAGE_SETTINGS` RBAC permission.
