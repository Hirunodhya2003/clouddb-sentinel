# Owner: Member 10
"""FastAPI v1 endpoints for Isolated Recovery Testing (RBAC-protected)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.exceptions import ResourceNotFoundError
from app.core.permissions import AuthenticatedUser, require_permissions
from app.database.session import get_db
from app.repositories.audit_repository import AuditLogRepository
from app.repositories.backup_repository import BackupRepository
from app.repositories.recovery_repository import RecoveryTestRepository
from app.schemas.recovery_test import (
    RecoveryTestListResponse,
    RecoveryTestRequest,
    RecoveryTestResponse,
)
from app.services.recovery_service import RecoveryValidationService

router = APIRouter(prefix="/recovery-tests", tags=["Recovery Tests"])


def get_recovery_service(db: Session = Depends(get_db)) -> RecoveryValidationService:
    return RecoveryValidationService(
        RecoveryTestRepository(db),
        BackupRepository(db),
        AuditLogRepository(db),
    )


@router.get("", response_model=RecoveryTestListResponse)
def list_recovery_tests(
    backup_id: int | None = Query(default=None, ge=1),
    test_status: str | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=200),
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: RecoveryValidationService = Depends(get_recovery_service),
) -> RecoveryTestListResponse:
    return service.list_recovery_tests(backup_id=backup_id, status=test_status, limit=limit)


@router.get("/{recovery_test_id}", response_model=RecoveryTestResponse)
def get_recovery_test(
    recovery_test_id: int,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: RecoveryValidationService = Depends(get_recovery_service),
) -> RecoveryTestResponse:
    try:
        return service.get_recovery_test(recovery_test_id)
    except ResourceNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("", response_model=RecoveryTestResponse, status_code=status.HTTP_201_CREATED)
def run_recovery_test(
    payload: RecoveryTestRequest,
    current_user: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS")),
    service: RecoveryValidationService = Depends(get_recovery_service),
) -> RecoveryTestResponse:
    try:
        return service.run_recovery_test(
            payload,
            executed_by=current_user.user_id,
            actor_username=current_user.username,
        )
    except ResourceNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
