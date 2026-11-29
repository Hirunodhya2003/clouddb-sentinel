# Owner: Member 01 / Production integration by Member 10
"""FastAPI v1 endpoints for Workspace User Management (RBAC-protected)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.permissions import AuthenticatedUser, require_permissions
from app.core.security import hash_password
from app.database.session import get_db

router = APIRouter(prefix="/users", tags=["Users"])


class UserCreateRequest(BaseModel):
    employee_code: str = Field(..., min_length=2, max_length=30)
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    email: EmailStr
    username: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=8, max_length=128)
    role_id: int = Field(default=1, ge=1)
    is_active: bool = True


class UserUpdateRequest(BaseModel):
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    email: EmailStr | None = None
    role_id: int | None = Field(default=None, ge=1)
    is_active: bool | None = None


@router.get("")
def list_users(
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_USERS", "user:read")),
    db: Session = Depends(get_db),
) -> list[dict[str, object]]:
    rows = db.execute(
        text(
            """
            SELECT u.user_id, u.role_id, u.employee_code, u.first_name, u.last_name,
                   u.email, u.username, u.is_active, r.role_name
            FROM users u
            LEFT JOIN roles r ON r.role_id = u.role_id
            ORDER BY u.user_id ASC
            """
        )
    ).mappings().all()
    return [dict(row) for row in rows]


@router.get("/{user_id}")
def get_user(
    user_id: int,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_USERS", "user:read")),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    row = db.execute(
        text(
            """
            SELECT u.user_id, u.role_id, u.employee_code, u.first_name, u.last_name,
                   u.email, u.username, u.is_active, r.role_name
            FROM users u
            LEFT JOIN roles r ON r.role_id = u.role_id
            WHERE u.user_id = :user_id
            """
        ),
        {"user_id": user_id},
    ).mappings().one_or_none()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return dict(row)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreateRequest,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_USERS", "user:create")),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    pw_hash = hash_password(payload.password)
    try:
        res = db.execute(
            text(
                """
                INSERT INTO users (role_id, employee_code, first_name, last_name, email, username, password_hash, is_active)
                VALUES (:role_id, :employee_code, :first_name, :last_name, :email, :username, :password_hash, :is_active)
                """
            ),
            {
                "role_id": payload.role_id,
                "employee_code": payload.employee_code,
                "first_name": payload.first_name,
                "last_name": payload.last_name,
                "email": str(payload.email),
                "username": payload.username,
                "password_hash": pw_hash,
                "is_active": payload.is_active,
            },
        )
        db.commit()
        new_id = res.lastrowid
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Could not create user (duplicate email, username, or employee code): {exc}",
        ) from exc

    return get_user(int(new_id), db=db)


@router.put("/{user_id}")
def update_user(
    user_id: int,
    payload: UserUpdateRequest,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_USERS", "user:update")),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    updates = payload.model_dump(exclude_none=True)
    if not updates:
        return get_user(user_id, db=db)

    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["user_id"] = user_id
    db.execute(text(f"UPDATE users SET {set_clause} WHERE user_id = :user_id"), updates)
    db.commit()
    return get_user(user_id, db=db)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_USERS", "user:delete")),
    db: Session = Depends(get_db),
) -> None:
    db.execute(text("DELETE FROM users WHERE user_id = :user_id"), {"user_id": user_id})
    db.commit()
