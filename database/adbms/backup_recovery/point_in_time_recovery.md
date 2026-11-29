<!-- Owner: Member 10 -->
# Point-in-Time Recovery (PITR) Guide — S.P. Apparel MySQL 8.0

`docker-compose.yml` enables MySQL binary logging (`--log-bin=mysql-bin`, 7-day retention) so S.P. Apparel can recover to any exact second between nightly full backups.

## Steps
1. Restore the latest `VERIFIED` nightly backup into `clouddb_sentinel_recovery_test`.
2. Identify the target stop timestamp before an accidental deletion or corruption.
3. Replay binary logs up to the exact timestamp:
   ```bash
   mysqlbinlog --stop-datetime="2026-11-28 14:29:59" /var/lib/mysql/mysql-bin.000001 \
     | mysql -u root -p clouddb_sentinel_recovery_test
   ```
4. Validate row counts with `verify_backup.sql` before promoting to production.
