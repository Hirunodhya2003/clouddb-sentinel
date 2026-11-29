<!-- Owner: Member 10 -->
# Production Deployment Guide — S.P. Apparels Ltd. (CloudDB Sentinel)

## 1. Pre-Deployment Checklist
- [ ] Copy `.env.example` to `.env` and set cryptographically strong values for `JWT_SECRET`, `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`, and `GRAFANA_ADMIN_PASSWORD`.
- [ ] Restrict `CORS_ORIGINS` to S.P. Apparel's production domain(s).
- [ ] Verify Docker Engine 24+ and Docker Compose v2 are installed on the host.
- [ ] Configure TLS termination (Nginx / AWS ALB / Cloudflare) in front of port `80`.

## 2. Deployment Steps
```bash
git checkout main && git pull origin main
bash scripts/start.sh production
bash scripts/health_check.sh
```

## 3. Post-Deployment Verification
1. Confirm `GET /health` and `GET /api/v1/health` return `{"status": "ok"}`.
2. Sign in as an `ADMIN` user, open `/database-admin/backups`, and trigger a `PRE_DEPLOYMENT` backup.
3. Run an isolated recovery test on `/database-admin/recovery-tests` and verify `status = PASSED`.
4. Confirm Grafana (`:3000`) and Prometheus (`:9090`) are scraping metrics cleanly.
