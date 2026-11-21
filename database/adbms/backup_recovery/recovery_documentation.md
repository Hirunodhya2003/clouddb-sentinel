<!-- Owner: Member 10 -->
# S.P. Apparel — Database Backup & Disaster Recovery Runbook

## 1. Recovery Objectives (Production Targets)

| Metric | Target | Enforcement Mechanism |
|---|---|---|
| **RPO (Recovery Point Objective)** | ≤ 15 minutes | Nightly full `mysqldump` + MySQL binlog continuous archiving |
| **RTO (Recovery Time Objective)** | ≤ 30 minutes | Pre-provisioned recovery MySQL instance & scripted restore |
| **Retention Policy** | 14 days local / 90 days offsite | Automated pruning in `backup_database.sh` |
| **Integrity Verification** | 100% SHA-256 + weekly test restore | Automated `restore_database.sh` + `verify_backup.sql` |

## 2. Backup Execution Procedure

```bash
export MYSQL_HOST=127.0.0.1
export MYSQL_DATABASE=clouddb_sentinel
export MYSQL_USER=root
export MYSQL_PASSWORD="<secret>"
bash database/adbms/backup_recovery/backup_database.sh FULL
```

Key flags used:
- `--single-transaction`: Consistent InnoDB snapshot without locking fabric/accessories warehouse writes.
- `--routines --triggers --events`: Preserves stored procedures, stock guards, and audit triggers.
- `gzip -9` + `sha256sum`: Compressed archive with tamper-evident cryptographic digest.

## 3. Isolated Recovery Validation Procedure

```bash
bash database/adbms/backup_recovery/restore_database.sh \
  ./backups/sp_apparel_clouddb_sentinel_full_YYYYMMDD_HHMMSS.sql.gz \
  clouddb_sentinel_recovery_test

mysql -u root -p < database/adbms/backup_recovery/verify_backup.sql
mysql -u root -p < database/adbms/backup_recovery/recovery_testing.sql
```

## 4. Incident Recovery Escalation

1. Declare maintenance window in S.P. Apparel System Settings.
2. Verify latest `VERIFIED` backup in `backup_records` (or via `/database-admin/backups`).
3. Validate SHA-256 checksum and perform dry-run restore to `clouddb_sentinel_recovery_test`.
4. Swap or restore primary database, run `scripts/health_check.sh`, and record an audit log entry.
