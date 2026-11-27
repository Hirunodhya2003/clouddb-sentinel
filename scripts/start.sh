#!/usr/bin/env bash
# Owner: Member 10
# CloudDB Sentinel | S.P. Apparels Ltd. — Production Stack Startup Script

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

MODE="${1:-standard}"

if [[ ! -f ".env" ]]; then
  echo "[INFO] .env not found — copying defaults from .env.example (update secrets before production use)."
  cp .env.example .env
fi

echo "[$(date -u +%FT%TZ)] Starting S.P. Apparel CloudDB Sentinel (${MODE} mode)..."

if [[ "${MODE}" == "prod" || "${MODE}" == "production" ]]; then
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
else
  docker compose up -d --build
fi

echo "[$(date -u +%FT%TZ)] Containers started. Running health verification..."
bash "${ROOT_DIR}/scripts/health_check.sh" || true
