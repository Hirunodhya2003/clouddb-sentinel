#!/usr/bin/env bash
# Owner: Member 10
# CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
# Safe Isolated Database Restoration Script (Checksum Verified)

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup_file.sql.gz> [target_database]" >&2
  exit 1
fi

BACKUP_FILE="$1"
TARGET_DB="${2:-clouddb_sentinel_recovery_test}"
DB_HOST="${MYSQL_RECOVERY_HOST:-${MYSQL_HOST:-127.0.0.1}}"
DB_PORT="${MYSQL_RECOVERY_PORT:-${MYSQL_PORT:-3306}}"
DB_USER="${MYSQL_USER:-root}"
DB_PASS="${MYSQL_PASSWORD:-${MYSQL_ROOT_PASSWORD:-}}"

if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "[ERROR] Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

# Verify SHA-256 checksum if sidecar exists
if [[ -f "${BACKUP_FILE}.sha256" ]]; then
  echo "[$(date -u +%FT%TZ)] Verifying SHA-256 integrity..."
  sha256sum -c "${BACKUP_FILE}.sha256"
fi

echo "[$(date -u +%FT%TZ)] Preparing isolated target database '${TARGET_DB}'..."
MYSQL_PWD="${DB_PASS}" mysql \
  --host="${DB_HOST}" \
  --port="${DB_PORT}" \
  --user="${DB_USER}" \
  -e "DROP DATABASE IF EXISTS \`${TARGET_DB}\`;
      CREATE DATABASE \`${TARGET_DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

START_TS="$(date +%s)"
echo "[$(date -u +%FT%TZ)] Restoring '${BACKUP_FILE}' into '${TARGET_DB}'..."

if [[ "${BACKUP_FILE}" == *.gz ]]; then
  gunzip -c "${BACKUP_FILE}" | MYSQL_PWD="${DB_PASS}" mysql \
    --host="${DB_HOST}" \
    --port="${DB_PORT}" \
    --user="${DB_USER}" \
    "${TARGET_DB}"
else
  MYSQL_PWD="${DB_PASS}" mysql \
    --host="${DB_HOST}" \
    --port="${DB_PORT}" \
    --user="${DB_USER}" \
    "${TARGET_DB}" < "${BACKUP_FILE}"
fi

END_TS="$(date +%s)"
DURATION="$((END_TS - START_TS))"

TABLE_COUNT="$(MYSQL_PWD="${DB_PASS}" mysql -N -s \
  --host="${DB_HOST}" --port="${DB_PORT}" --user="${DB_USER}" \
  -e "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA='${TARGET_DB}' AND TABLE_TYPE='BASE TABLE';")"

echo "[$(date -u +%FT%TZ)] Restoration complete in ${DURATION}s. Verified tables: ${TABLE_COUNT}."
