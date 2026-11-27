#!/usr/bin/env bash
# Owner: Member 10
# One-command isolated recovery drill runner for S.P. Apparel CloudDB Sentinel

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-${ROOT_DIR}/backups}"
TARGET_DB="${1:-clouddb_sentinel_recovery_test}"

LATEST_ARCHIVE="$(ls -t "${BACKUP_DIR}"/*.sql.gz 2>/dev/null | head -n 1 || true)"

if [[ -z "${LATEST_ARCHIVE}" ]]; then
  echo "[ERROR] No .sql.gz backup archives found in ${BACKUP_DIR}." >&2
  exit 1
fi

echo "[INFO] Running isolated recovery drill using archive: ${LATEST_ARCHIVE}"
bash "${ROOT_DIR}/database/adbms/backup_recovery/restore_database.sh" "${LATEST_ARCHIVE}" "${TARGET_DB}"
