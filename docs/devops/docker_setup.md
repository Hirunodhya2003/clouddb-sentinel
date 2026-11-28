<!-- Owner: Member 10 -->
# Docker & Container Architecture — S.P. Apparels Ltd. (CloudDB Sentinel)

## 1. Services in `docker-compose.yml`

| Service | Image / Build | Purpose | Port |
|---|---|---|---|
| `mysql` | `mysql:8.0` | Primary InnoDB database (`clouddb_sentinel`) with binlogs & slow query log | `3306` |
| `mysql_recovery` | `mysql:8.0` | Isolated recovery-test database (`clouddb_sentinel_recovery_test`) | internal |
| `backend` | `./backend/Dockerfile` | Multi-stage Python 3.12 FastAPI + `default-mysql-client` (non-root `sentinel` user) | `8000` |
| `frontend` | `./frontend/Dockerfile` | Multi-stage Node 20 Vite build + Nginx 1.27 Alpine reverse proxy | `80` |
| `prometheus` | `prom/prometheus:v2.55.1` | Metrics scraping & alerting | `9090` |
| `grafana` | `grafana/grafana:11.3.0` | Dashboards for API, MySQL & host metrics | `3000` |

## 2. Quick Start

```bash
cp .env.example .env
# Edit .env with strong production secrets
bash scripts/start.sh production
bash scripts/health_check.sh
```

## 3. Graceful Shutdown

```bash
bash scripts/stop.sh
# To also wipe persistent volumes:
bash scripts/stop.sh --volumes
```
