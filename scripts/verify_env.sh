#!/usr/bin/env bash
# Owner: Member 10
# Pre-flight production environment & secret validator for S.P. Apparel

set -euo pipefail

ENV_FILE="${1:-.env}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[FAIL] Environment file '${ENV_FILE}' not found. Copy .env.example to .env first." >&2
  exit 1
fi

REQUIRED_VARS=(JWT_SECRET MYSQL_ROOT_PASSWORD MYSQL_PASSWORD MYSQL_DATABASE MYSQL_USER)
ERRORS=0

# shellcheck disable=SC1090
set -a && source "${ENV_FILE}" && set +a

for var in "${REQUIRED_VARS[@]}"; do
  val="${!var:-}"
  if [[ -z "${val}" || "${val}" == *"CHANGE_ME"* ]]; then
    echo "[FAIL] ${var} is missing or still uses a placeholder value." >&2
    ERRORS=$((ERRORS + 1))
  fi
done

if [[ "${#JWT_SECRET}" -lt 32 ]]; then
  echo "[FAIL] JWT_SECRET must be at least 32 characters for HS256 production security." >&2
  ERRORS=$((ERRORS + 1))
fi

if [[ "${ERRORS}" -gt 0 ]]; then
  echo "Environment validation failed with ${ERRORS} issue(s)." >&2
  exit 1
fi

echo "[PASS] Production environment validation succeeded for S.P. Apparel CloudDB Sentinel."
