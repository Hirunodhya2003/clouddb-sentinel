<!-- Owner: Member 10 -->
# CI/CD Pipelines (GitHub Actions & Jenkins) — S.P. Apparels Ltd.

CloudDB Sentinel ships with **dual CI/CD automation** supporting both **GitHub Actions** (cloud-native PR validation & image builds) and **Jenkins** (on-premise S.P. Apparel factory/server deployment).

## 1. GitHub Actions Workflows (`.github/workflows/`)
- **`backend-ci.yml`**: Installs Python 3.12 dependencies, runs `python -m compileall`, and executes `pytest` against Member 10's RBAC, Audit, Backup, Recovery, and Admin suites.
- **`frontend-ci.yml`**: Installs Node 20 dependencies, executes Vitest UI tests (`src/tests/audit-backup.test.jsx`), and verifies the production `vite build`.
- **`database-ci.yml`**: Spins up a live `mysql:8.0` service container, validates bash script syntax, executes DDL & auditing/backup SQL scripts, and runs an end-to-end `backup_database.sh` → `restore_database.sh` → `verify_backup.sql` smoke test.
- **`cd.yml`**: Validates `docker-compose.yml` + `docker-compose.prod.yml` and builds production backend and frontend Docker images via Buildx.

## 2. Jenkins Declarative Pipeline (`Jenkinsfile`)
Stages executed on Jenkins:
1. **Checkout**: Pulls target branch and prints recent commits.
2. **Parallel Verification**:
   - Backend Pytest + JUnit XML report publishing
   - Frontend Vitest + Production Vite build
   - Database SQL & Shell script validation
3. **Docker Build & Compose Validation**: Validates Compose config and tags backend/frontend images with `${BUILD_NUMBER}-${GIT_COMMIT}`.
4. **Pre-Deployment & Deploy** (`main` / `develop`): Deploys via `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build` and runs `scripts/health_check.sh`.
