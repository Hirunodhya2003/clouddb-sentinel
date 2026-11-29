from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.permissions import AuthenticatedUser, get_current_user
from app.core.security import hash_password, verify_password
from app.database import get_db
from app.schemas.auth import LoginRequest, LoginResponse
from app.services.auth_service import authenticate

router = APIRouter(prefix="/auth", tags=["Auth"])


class ProfileUpdateRequest(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    email: EmailStr | None = None
    current_password: str | None = Field(default=None, min_length=1, max_length=128)
    new_password: str | None = Field(default=None, min_length=8, max_length=128)


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    result = authenticate(db, str(payload.email), payload.password)

    if result is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return result


@router.post("/logout")
def logout(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict[str, str]:
    return {"status": "logged_out", "user": current_user.username}


@router.get("/me")
def get_me(
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    row = None
    try:
        row = db.execute(
            text(
                """
                SELECT u.user_id, u.employee_code, u.first_name, u.last_name,
                       u.email, u.username, u.is_active, r.role_name
                FROM users u
                LEFT JOIN roles r ON r.role_id = u.role_id
                WHERE u.user_id = :user_id
                """
            ),
            {"user_id": current_user.user_id},
        ).mappings().one_or_none()
    except Exception:
        row = None

    if row is not None:
        return {
            "user_id": row["user_id"],
            "employee_code": row["employee_code"],
            "first_name": row["first_name"],
            "last_name": row["last_name"] or "",
            "email": row["email"],
            "username": row["username"],
            "role": str(row["role_name"] or current_user.role_name),
            "is_active": bool(row["is_active"]),
            "permissions": sorted(current_user.permissions),
            "organization": "S.P. Apparels Ltd.",
        }

    return {
        "user_id": current_user.user_id,
        "employee_code": f"SPA-{current_user.user_id:03d}",
        "first_name": current_user.username,
        "last_name": "",
        "email": current_user.email,
        "username": current_user.username,
        "role": current_user.role_name,
        "is_active": current_user.is_active,
        "permissions": sorted(current_user.permissions),
        "organization": "S.P. Apparels Ltd.",
    }


@router.put("/me")
def update_me(
    payload: ProfileUpdateRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    updates: dict[str, object] = {}
    if payload.first_name is not None:
        updates["first_name"] = payload.first_name.strip()
    if payload.last_name is not None:
        updates["last_name"] = payload.last_name.strip()
    if payload.email is not None:
        updates["email"] = str(payload.email)

    if payload.new_password:
        if not payload.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is required to set a new password.",
            )
        stored = db.execute(
            text("SELECT password_hash FROM users WHERE user_id = :user_id"),
            {"user_id": current_user.user_id},
        ).scalar_one_or_none()
        if not stored or not verify_password(payload.current_password, str(stored)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect.",
            )
        updates["password_hash"] = hash_password(payload.new_password)

    if updates:
        set_clause = ", ".join(f"{k} = :{k}" for k in updates)
        updates["user_id"] = current_user.user_id
        db.execute(text(f"UPDATE users SET {set_clause} WHERE user_id = :user_id"), updates)
        db.commit()

    return get_me(current_user=current_user, db=db)
