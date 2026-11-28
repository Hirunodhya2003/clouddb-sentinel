<!-- Owner: Member 10 -->
# Monitoring & Backup Alerting Runbook — S.P. Apparels Ltd.

Prometheus scrapes FastAPI, MySQL, and host metrics using `monitoring/prometheus/prometheus.yml` alongside `monitoring/prometheus/alert_rules.yml` and `monitoring/prometheus/backup_alert_rules.yml`.

## Key Operational Alerts
- **API Down (`up{job="backend"} == 0`)**: Page on-call DevOps engineer immediately; run `scripts/health_check.sh`.
- **MySQL Down (`mysql_up == 0`)**: Check container logs and initiate failover/recovery runbook.
- **Backup Staleness**: Trigger manual backup via `/database-admin/backups` or `scripts/backup_cron.sh FULL`.
