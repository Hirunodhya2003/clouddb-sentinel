# Owner: Member 10
"""Unit & integration tests for Audit Logs API and RBAC authorization."""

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


def _make_token(role: str = "ADMIN", permissions: list[str] | None = None, user_id: int = 1) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": str(user_id),
            "username": "sp_admin",
            "role": role,
            "permissions": permissions or [],
            "iat": now,
            "exp": now + timedelta(hours=1),
        },
        os.environ["JWT_SECRET"],
        algorithm="HS256",
    )


@pytest.fixture()
def m10_client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine, tables=[AuditLog.__table__])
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
            yield client, SessionLocal
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_audit_logs_requires_authentication(m10_client):
    client, _ = m10_client
    res = client.get("/api/v1/audit-logs")
    assert res.status_code == 401


def test_audit_logs_enforces_rbac_permission(m10_client):
    client, _ = m10_client
    cashier_token = _make_token(role="CASHIER", permissions=["VIEW_SALES"])
    res = client.get("/api/v1/audit-logs", headers={"Authorization": f"Bearer {cashier_token}"})
    assert res.status_code == 403


def test_audit_logs_list_filter_detail_and_summary(m10_client):
    client, SessionLocal = m10_client
    with SessionLocal() as db:
        db.add_all(
            [
                AuditLog(
                    table_name="products",
                    record_id="101",
                    action_type="INSERT",
                    new_values={"product_code": "SPA-FAB-001", "product_name": "Cotton Jersey 180GSM"},
                    changed_by=1,
                    db_user="sp_admin",
                    summary="Created Cotton Jersey 180GSM fabric roll",
                ),
                AuditLog(
                    table_name="inventory",
                    record_id="55",
                    action_type="UPDATE",
                    old_values={"quantity_on_hand": 100},
                    new_values={"quantity_on_hand": 140},
                    changed_by=2,
                    db_user="inv_mgr",
                    summary="Restocked fabric inventory",
                ),
            ]
        )
        db.commit()

    token = _make_token(role="MANAGER", permissions=["VIEW_AUDIT_LOGS"])
    headers = {"Authorization": f"Bearer {token}"}

    # List all
    res = client.get("/api/v1/audit-logs", headers=headers)
    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 2
    assert len(body["items"]) == 2

    # Filter by table_name
    res_filtered = client.get("/api/v1/audit-logs?table_name=products", headers=headers)
    assert res_filtered.status_code == 200
    assert res_filtered.json()["total"] == 1
    audit_id = res_filtered.json()["items"][0]["audit_id"]

    # Detail
    res_detail = client.get(f"/api/v1/audit-logs/{audit_id}", headers=headers)
    assert res_detail.status_code == 200
    assert res_detail.json()["record_id"] == "101"

    # Not found
    assert client.get("/api/v1/audit-logs/99999", headers=headers).status_code == 404

    # Summary
    res_summary = client.get("/api/v1/audit-logs/summary", headers=headers)
    assert res_summary.status_code == 200
    summary = res_summary.json()
    assert summary["total_events"] == 2
    assert summary["by_table"]["products"] == 1
    assert summary["by_action"]["UPDATE"] == 1
