# Owner: Member 10
"""Unit & integration tests for System Settings & Database Admin API."""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone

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
            "username": "super_admin",
            "role": role,
            "permissions": permissions or [],
            "iat": now,
            "exp": now + timedelta(hours=1),
        },
        os.environ["JWT_SECRET"],
        algorithm="HS256",
    )


@pytest.fixture()
def admin_client():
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


def test_get_and_update_system_settings_and_overview(admin_client):
    headers = {"Authorization": f"Bearer {_make_token()}"}

    # Verify S.P. Apparel branding and settings
    res = admin_client.get("/api/v1/system/settings", headers=headers)
    assert res.status_code == 200
    settings_data = res.json()
    assert settings_data["branding"]["organization_name"] == "S.P. Apparels Ltd."
    assert settings_data["branding"]["tagline"] == "Dressing the Future"
    assert settings_data["enforce_rbac"] is True

    # Update settings and verify audit trail is recorded
    update_res = admin_client.put(
        "/api/v1/system/settings",
        json={"backup_retention_days": 30, "rpo_target_minutes": 10},
        headers=headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["backup_retention_days"] == 30
    assert update_res.json()["rpo_target_minutes"] == 10

    # Database admin overview
    overview_res = admin_client.get("/api/v1/system/database-overview", headers=headers)
    assert overview_res.status_code == 200
    overview = overview_res.json()
    assert overview["status"] == "HEALTHY"
    assert overview["total_audit_logs"] >= 1
    assert len(overview["checks"]) == 4


def test_health_endpoints(admin_client):
    assert admin_client.get("/health").status_code == 200
    assert admin_client.get("/api/v1/health").status_code == 200
