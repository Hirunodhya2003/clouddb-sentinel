# Owner: Member 01 / Production integration by Member 10
"""FastAPI v1 endpoints for Roles & Permissions directory."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.session import get_db

router = APIRouter(tags=["Roles & Permissions"])


@router.get("/roles")
def list_roles(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        text("SELECT role_id, role_name, description FROM roles ORDER BY role_id")
    ).mappings().all()
    return [dict(r) for r in rows]


@router.get("/permissions")
def list_permissions(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        text(
            "SELECT permission_id, permission_name, permission_code, description "
            "FROM permissions ORDER BY permission_id"
        )
    ).mappings().all()
    return [dict(r) for r in rows]
