#!/usr/bin/env bash
# Owner: Member 10
# CloudDB Sentinel | S.P. Apparels Ltd. — Graceful Stack Shutdown Script

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

PURGE_VOLUMES="${1:-}"

echo "[$(date -u +%FT%TZ)] Stopping S.P. Apparel CloudDB Sentinel services..."

if [[ "${PURGE_VOLUMES}" == "--volumes" ]]; then
  echo "[WARN] Removing named Docker volumes (database & backup storage will be reset)."
  docker compose down -v --remove-orphans
else
  docker compose down --remove-orphans
fi

echo "[$(date -u +%FT%TZ)] Shutdown complete."
