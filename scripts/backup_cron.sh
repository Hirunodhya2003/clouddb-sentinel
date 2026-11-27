#!/usr/bin/env bash
# Owner: Member 10
# Docker-aware scheduled backup runner for S.P. Apparel CloudDB Sentinel

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_TYPE="${1:-FULL}"

if [[ -f "${ROOT_DIR}/.env" ]]; then
  # shellcheck disable=SC1091
  set -a && source "${ROOT_DIR}/.env" && set +a
fi

exec bash "${ROOT_DIR}/database/adbms/backup_recovery/backup_database.sh" "${BACKUP_TYPE}"
