#!/usr/bin/env bash
# Owner: Member 10
# CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
# Production MySQL Backup Script with Single-Transaction Snapshot, Gzip & SHA-256

set -euo pipefail

DB_HOST="${MYSQL_HOST:-127.0.0.1}"
DB_PORT="${MYSQL_PORT:-3306}"
DB_NAME="${MYSQL_DATABASE:-clouddb_sentinel}"
DB_USER="${MYSQL_USER:-root}"
DB_PASS="${MYSQL_PASSWORD:-${MYSQL_ROOT_PASSWORD:-}}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
BACKUP_TYPE="${1:-FULL}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"

TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
BACKUP_NAME="sp_apparel_${DB_NAME}_${BACKUP_TYPE,,}_${TIMESTAMP}"
SQL_FILE="${BACKUP_DIR}/${BACKUP_NAME}.sql"
GZ_FILE="${SQL_FILE}.gz"
SHA_FILE="${GZ_FILE}.sha256"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -u +%FT%TZ)] Starting ${BACKUP_TYPE} backup for database '${DB_NAME}'..."

DUMP_ARGS=(
  --host="${DB_HOST}"
  --port="${DB_PORT}"
  --user="${DB_USER}"
  --single-transaction
  --quick
  --routines
  --triggers
  --events
  --hex-blob
  --default-character-set=utf8mb4
)

if [[ "${BACKUP_TYPE^^}" == "SCHEMA_ONLY" ]]; then
  DUMP_ARGS+=(--no-data)
fi

MYSQL_PWD="${DB_PASS}" mysqldump "${DUMP_ARGS[@]}" "${DB_NAME}" | gzip -9 > "${GZ_FILE}"

if [[ ! -s "${GZ_FILE}" ]]; then
  echo "[ERROR] Backup file is empty: ${GZ_FILE}" >&2
  rm -f "${GZ_FILE}"
  exit 1
fi

sha256sum "${GZ_FILE}" > "${SHA_FILE}"
CHECKSUM="$(awk '{print $1}' "${SHA_FILE}")"
SIZE_BYTES="$(stat -c%s "${GZ_FILE}" 2>/dev/null || stat -f%z "${GZ_FILE}")"

echo "[$(date -u +%FT%TZ)] Backup completed: ${GZ_FILE} (${SIZE_BYTES} bytes)"
echo "[$(date -u +%FT%TZ)] SHA-256: ${CHECKSUM}"

# Register backup in backup_records if table exists
MYSQL_PWD="${DB_PASS}" mysql \
  --host="${DB_HOST}" \
  --port="${DB_PORT}" \
  --user="${DB_USER}" \
  "${DB_NAME}" \
  -e "INSERT INTO backup_records
        (backup_name, backup_type, database_name, file_path, file_size_bytes, checksum_sha256, compression, status, started_at, completed_at, notes)
      VALUES
        ('${BACKUP_NAME}', '${BACKUP_TYPE^^}', '${DB_NAME}', '${GZ_FILE}', ${SIZE_BYTES}, '${CHECKSUM}', 'gzip', 'COMPLETED', NOW(), NOW(), 'Created via backup_database.sh');" \
  2>/dev/null || echo "[WARN] Could not register backup in backup_records table."

# Prune backups older than retention policy
find "${BACKUP_DIR}" -type f -name "sp_apparel_${DB_NAME}_*.sql.gz*" -mtime "+${RETENTION_DAYS}" -delete 2>/dev/null || true

echo "[$(date -u +%FT%TZ)] Retention cleanup complete (>${RETENTION_DAYS} days pruned)."
