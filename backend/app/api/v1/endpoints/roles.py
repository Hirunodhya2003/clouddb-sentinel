# Owner: Member 01 / Production integration by Member 10
"""FastAPI v1 endpoints for Roles & Permissions matrix management."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.permissions import AuthenticatedUser, require_permissions
from app.database.session import get_db

router = APIRouter(tags=["Roles & Permissions"])


def _normalize_code(raw: str | None) -> str:
    val = str(raw or "system:view").strip()
    return val if ":" in val else f"system:{val.lower()}"


class RolePermissionsUpdate(BaseModel):
    permissions: list[str]


@router.get("/roles")
def list_roles(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    roles = db.execute(
        text("SELECT role_id, role_name, description FROM roles ORDER BY role_id")
    ).mappings().all()

    results: list[dict[str, object]] = []
    for r in roles:
        perms = db.execute(
            text(
                """
                SELECT COALESCE(p.permission_code, p.permission_name) AS code
                FROM permissions p
                JOIN role_permissions rp ON rp.permission_id = p.permission_id
                WHERE rp.role_id = :role_id
                ORDER BY code
                """
            ),
            {"role_id": r["role_id"]},
        ).scalars().all()
        results.append(
            {
                "id": r["role_id"],
                "role_id": r["role_id"],
                "name": r["role_name"],
                "role_name": r["role_name"],
                "description": r["description"],
                "permissions": [_normalize_code(code) for code in perms],
            }
        )
    return results


@router.get("/permissions")
def list_permissions(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        text(
            "SELECT permission_id, permission_name, permission_code, description "
            "FROM permissions ORDER BY permission_id"
        )
    ).mappings().all()
    results = []
    for r in rows:
        code = _normalize_code(r["permission_code"] or r["permission_name"])
        results.append(
            {
                "id": r["permission_id"],
                "permission_id": r["permission_id"],
                "code": code,
                "name": r["permission_name"],
                "description": r["description"],
            }
        )
    return results


@router.put("/roles/{role_id}/permissions")
def update_role_permissions(
    role_id: int,
    payload: RolePermissionsUpdate,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_ROLES", "role:update")),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    role = db.execute(
        text("SELECT role_id, role_name FROM roles WHERE role_id = :role_id"),
        {"role_id": role_id},
    ).mappings().one_or_none()
    if role is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found.")

    db.execute(text("DELETE FROM role_permissions WHERE role_id = :role_id"), {"role_id": role_id})
    all_perms = db.execute(
        text("SELECT permission_id, permission_name, permission_code FROM permissions")
    ).mappings().all()
    code_to_id = {
        _normalize_code(p["permission_code"] or p["permission_name"]): p["permission_id"]
        for p in all_perms
    }

    for code in payload.permissions:
        perm_id = code_to_id.get(_normalize_code(code))
        if perm_id is not None:
            db.execute(
                text(
                    "INSERT OR IGNORE INTO role_permissions (role_id, permission_id) "
                    "VALUES (:role_id, :permission_id)"
                ),
                {"role_id": role_id, "permission_id": perm_id},
            )
    db.commit()
    return {"role_id": role_id, "permissions": payload.permissions}
