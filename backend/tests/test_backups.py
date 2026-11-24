# Owner: Member 10
"""Unit & integration tests for Backup Management API."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
os.environ.setdefault("JWT_SECRET", "test-sp-apparel-secret")

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models.audit_log import AuditLog
from app.models.backup_record import BackupRecord
from app.models.recovery_test import RecoveryTest


def _make_token(role: str = "ADMIN", permissions: list[str] | None = None) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": "1",
            "username": "dba_admin",
            "role": role,
            "permissions": permissions or [],
            "iat": now,
            "exp": now + timedelta(hours=1),
        },
        os.environ["JWT_SECRET"],
        algorithm="HS256",
    )


@pytest.fixture()
def backup_client(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("BACKUP_DIR", str(tmp_path / "backups"))
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(
        bind=engine,
        tables=[AuditLog.__table__, BackupRecord.__table__, RecoveryTest.__table__],
    )
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_create_list_get_and_restore_test_backup(backup_client):
    headers = {"Authorization": f"Bearer {_make_token()}"}

    # Create backup
    create_res = backup_client.post(
        "/api/v1/backups",
        json={"backup_type": "FULL", "notes": "Pre-release S.P. Apparel snapshot"},
        headers=headers,
    )
    assert create_res.status_code == 201
    backup = create_res.json()
    assert backup["status"] == "COMPLETED"
    assert backup["checksum_sha256"] is not None
    assert len(backup["checksum_sha256"]) == 64
    assert backup["file_size_bytes"] > 0
    assert Path(backup["file_path"]).exists()

    # List backups
    list_res = backup_client.get("/api/v1/backups", headers=headers)
    assert list_res.status_code == 200
    assert list_res.json()["total"] == 1
    assert list_res.json()["total_storage_bytes"] == backup["file_size_bytes"]

    # Get backup detail
    detail_res = backup_client.get(f"/api/v1/backups/{backup['backup_id']}", headers=headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["backup_name"] == backup["backup_name"]

    # Restore test via /backups/{id}/restore-test
    restore_res = backup_client.post(
        f"/api/v1/backups/{backup['backup_id']}/restore-test",
        headers=headers,
    )
    assert restore_res.status_code == 201
    assert restore_res.json()["status"] == "PASSED"
    assert restore_res.json()["checksum_matched"] is True

    # Backup status should now be VERIFIED
    verified_res = backup_client.get(f"/api/v1/backups/{backup['backup_id']}", headers=headers)
    assert verified_res.json()["status"] == "VERIFIED"


def test_backup_not_found_returns_404(backup_client):
    headers = {"Authorization": f"Bearer {_make_token()}"}
    assert backup_client.get("/api/v1/backups/9999", headers=headers).status_code == 404
