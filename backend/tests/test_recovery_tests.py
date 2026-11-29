# Owner: Member 10
"""Unit & integration tests for Recovery Testing API."""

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


def _make_token(role: str = "ADMIN") -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": "1",
            "username": "dba_tester",
            "role": role,
            "permissions": ["MANAGE_SETTINGS", "VIEW_AUDIT_LOGS"],
            "iat": now,
            "exp": now + timedelta(hours=1),
        },
        os.environ["JWT_SECRET"],
        algorithm="HS256",
    )


@pytest.fixture()
def recovery_client(tmp_path: Path, monkeypatch):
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


def test_run_list_and_get_recovery_tests(recovery_client):
    headers = {"Authorization": f"Bearer {_make_token()}"}

    backup = recovery_client.post(
        "/api/v1/backups",
        json={"backup_type": "PRE_DEPLOYMENT", "notes": "DR drill"},
        headers=headers,
    ).json()

    run_res = recovery_client.post(
        "/api/v1/recovery-tests",
        json={
            "backup_id": backup["backup_id"],
            "test_database_name": "clouddb_sentinel_recovery_test",
        },
        headers=headers,
    )
    assert run_res.status_code == 201
    test_obj = run_res.json()
    assert test_obj["status"] == "PASSED"
    assert test_obj["tables_verified"] >= 3
    assert test_obj["checksum_matched"] is True

    # List recovery tests
    list_res = recovery_client.get("/api/v1/recovery-tests", headers=headers)
    assert list_res.status_code == 200
    assert list_res.json()["total"] == 1
    assert list_res.json()["passed_count"] == 1
    assert list_res.json()["pass_rate_percent"] == 100.0

    # Get single recovery test
    detail_res = recovery_client.get(
        f"/api/v1/recovery-tests/{test_obj['recovery_test_id']}",
        headers=headers,
    )
    assert detail_res.status_code == 200
    assert detail_res.json()["backup_id"] == backup["backup_id"]

    # Missing backup returns 404
    missing_res = recovery_client.post(
        "/api/v1/recovery-tests",
        json={"backup_id": 99999, "test_database_name": "clouddb_sentinel_recovery_test"},
        headers=headers,
    )
    assert missing_res.status_code == 404
