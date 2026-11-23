from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.permissions import AuthenticatedUser, get_current_user
from app.database import get_db
from app.schemas.auth import LoginRequest, LoginResponse
from app.services.auth_service import authenticate

router = APIRouter(prefix="/auth", tags=["Auth"])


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
def get_me(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict[str, object]:
    return {
        "user_id": current_user.user_id,
        "username": current_user.username,
        "email": current_user.email,
        "role": current_user.role_name,
        "permissions": sorted(current_user.permissions),
    }