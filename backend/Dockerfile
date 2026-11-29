# Owner: Member 10
# CloudDB Sentinel | S.P. Apparel — Production FastAPI Backend Dockerfile

FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /build

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libffi-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN python -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip \
    && /opt/venv/bin/pip install -r requirements.txt

# ---------- Runtime stage ----------
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    BACKUP_DIR="/var/backups/clouddb_sentinel"

WORKDIR /app

# Install MySQL client utilities (mysqldump/mysql) for live backup & recovery operations
RUN apt-get update && apt-get install -y --no-install-recommends \
    default-mysql-client \
    curl \
    gzip \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system sentinel \
    && useradd --system --gid sentinel --create-home sentinel \
    && mkdir -p /var/backups/clouddb_sentinel \
    && chown -R sentinel:sentinel /app /var/backups/clouddb_sentinel

COPY --from=builder /opt/venv /opt/venv
COPY --chown=sentinel:sentinel . /app

USER sentinel

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl -fsS http://127.0.0.1:8000/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2", "--proxy-headers"]
