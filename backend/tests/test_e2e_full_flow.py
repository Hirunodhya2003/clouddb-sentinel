# Owner: Member 10
"""Full End-to-End (E2E) Lifecycle Test for S.P. Apparel CloudDB Sentinel."""

from __future__ import annotations

import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["JWT_SECRET"] = "sp_apparel_e2e_test_secret_key_minimum_32_characters_2026"

from app.core.security import hash_password
from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models.audit_log import AuditLog
from app.models.backup_record import BackupRecord
from app.models.recovery_test import RecoveryTest


@pytest.fixture()
def e2e_client(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("BACKUP_DIR", str(tmp_path / "e2e_backups"))
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(
        bind=engine,
        tables=[AuditLog.__table__, BackupRecord.__table__, RecoveryTest.__table__],
    )
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE roles (role_id INTEGER PRIMARY KEY, role_name TEXT, description TEXT)"))
        conn.execute(text("CREATE TABLE permissions (permission_id INTEGER PRIMARY KEY, permission_name TEXT, permission_code TEXT, description TEXT)"))
        conn.execute(text("CREATE TABLE role_permissions (role_id INTEGER, permission_id INTEGER)"))
        conn.execute(
            text(
                "CREATE TABLE users (user_id INTEGER PRIMARY KEY, role_id INTEGER, employee_code TEXT, "
                "first_name TEXT, last_name TEXT, email TEXT UNIQUE, username TEXT UNIQUE, password_hash TEXT, is_active BOOLEAN)"
            )
        )
        conn.execute(text("INSERT INTO roles VALUES (1, 'ADMIN', 'Super Admin')"))
        conn.execute(text("INSERT INTO permissions VALUES (1, 'VIEW_AUDIT_LOGS', 'VIEW_AUDIT_LOGS', 'View audit logs')"))
        conn.execute(text("INSERT INTO permissions VALUES (2, 'MANAGE_SETTINGS', 'MANAGE_SETTINGS', 'Manage settings')"))
        conn.execute(text("INSERT INTO role_permissions VALUES (1, 1), (1, 2)"))
        conn.execute(
            text(
                "INSERT INTO users VALUES (1, 1, 'SPA-001', 'Chathuka', 'Admin', "
                "'admin@s-p-apparels.com', 'sp_admin', :pw, 1)"
            ),
            {"pw": hash_password("Admin@12345")},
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


def test_full_sp_apparel_e2e_lifecycle(e2e_client: TestClient):
    # 1. Health Check
    health = e2e_client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json()["organization"] == "S.P. Apparels Ltd."

    # 2. Authenticate via POST /api/v1/auth/login
    login_res = e2e_client.post(
        "/api/v1/auth/login",
        json={"email": "admin@s-p-apparels.com", "password": "Admin@12345"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Fetch & Update Own Profile (/api/v1/auth/me)
    me_res = e2e_client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["employee_code"] == "SPA-001"

    upd_me = e2e_client.put(
        "/api/v1/auth/me",
        json={"first_name": "Chathuka", "last_name": "Edirisinghe"},
        headers=headers,
    )
    assert upd_me.status_code == 200
    assert upd_me.json()["last_name"] == "Edirisinghe"

    # 4. Create Backup & Verify Checksum
    bk_res = e2e_client.post(
        "/api/v1/backups",
        json={"backup_type": "FULL", "notes": "E2E production readiness snapshot"},
        headers=headers,
    )
    assert bk_res.status_code == 201
    backup_id = bk_res.json()["backup_id"]
    assert bk_res.json()["status"] == "COMPLETED"

    # 5. Run Isolated Recovery Drill & Verify Upgrade to VERIFIED
    rec_res = e2e_client.post(f"/api/v1/backups/{backup_id}/restore-test", headers=headers)
    assert rec_res.status_code == 201
    assert rec_res.json()["status"] == "PASSED"
    assert rec_res.json()["checksum_matched"] is True

    bk_after = e2e_client.get(f"/api/v1/backups/{backup_id}", headers=headers)
    assert bk_after.json()["status"] == "VERIFIED"

    # 6. Update System Settings & Verify Audit Trail Recorded All Events
    set_res = e2e_client.put(
        "/api/v1/system/settings",
        json={"backup_retention_days": 21, "rpo_target_minutes": 10},
        headers=headers,
    )
    assert set_res.status_code == 200
    assert set_res.json()["backup_retention_days"] == 21

    audit_res = e2e_client.get("/api/v1/audit-logs", headers=headers)
    assert audit_res.status_code == 200
    actions = {item["action_type"] for item in audit_res.json()["items"]}
    assert {"BACKUP", "RESTORE", "CONFIG_CHANGE"}.issubset(actions)

    # 7. Database Admin Overview
    ov_res = e2e_client.get("/api/v1/system/database-overview", headers=headers)
    assert ov_res.status_code == 200
    assert ov_res.json()["status"] == "HEALTHY"
    assert ov_res.json()["verified_backups"] == 1

    # 8. Logout
    logout_res = e2e_client.post("/api/v1/auth/logout", headers=headers)
    assert logout_res.status_code == 200
    assert logout_res.json()["status"] == "logged_out"
