#!/usr/bin/env bash
# Owner: Member 10
# CloudDB Sentinel | S.P. Apparels Ltd. — End-to-End Service Health Check

set -euo pipefail

BACKEND_URL="${BACKEND_HEALTH_URL:-http://127.0.0.1:${BACKEND_PORT:-8000}/health}"
FRONTEND_URL="${FRONTEND_HEALTH_URL:-http://127.0.0.1:${FRONTEND_PORT:-80}/nginx-health}"
MYSQL_CONTAINER="${MYSQL_CONTAINER:-sp-apparel-sentinel-mysql}"

FAILURES=0

check_http() {
  local name="$1"
  local url="$2"
  if curl -fsS --max-time 5 "${url}" >/dev/null 2>&1; then
    echo "[PASS] ${name} reachable at ${url}"
  else
    echo "[FAIL] ${name} unreachable at ${url}" >&2
    FAILURES=$((FAILURES + 1))
  fi
}

echo "=== S.P. Apparel CloudDB Sentinel Health Check ==="
check_http "Backend FastAPI" "${BACKEND_URL}"
check_http "Frontend Nginx" "${FRONTEND_URL}"

if command -v docker >/dev/null 2>&1 && docker ps --format '{{.Names}}' | grep -qx "${MYSQL_CONTAINER}"; then
  if docker exec "${MYSQL_CONTAINER}" mysqladmin ping -h 127.0.0.1 --silent >/dev/null 2>&1; then
    echo "[PASS] MySQL container (${MYSQL_CONTAINER}) is healthy"
  else
    echo "[FAIL] MySQL container (${MYSQL_CONTAINER}) ping failed" >&2
    FAILURES=$((FAILURES + 1))
  fi
else
  echo "[SKIP] MySQL Docker container (${MYSQL_CONTAINER}) not running locally"
fi

if [[ "${FAILURES}" -gt 0 ]]; then
  echo "Health check failed with ${FAILURES} error(s)." >&2
  exit 1
fi

echo "All checked services are healthy."
