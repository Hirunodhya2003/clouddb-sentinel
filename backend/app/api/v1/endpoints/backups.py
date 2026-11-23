# Owner: Member 10
"""FastAPI v1 endpoints for Database Backup Management & Restore Testing (RBAC-protected)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.exceptions import ResourceNotFoundError
from app.core.permissions import AuthenticatedUser, require_permissions
from app.database.session import get_db
from app.repositories.audit_repository import AuditLogRepository
from app.repositories.backup_repository import BackupRepository
from app.repositories.recovery_repository import RecoveryTestRepository
from app.schemas.backup import BackupCreateRequest, BackupListResponse, BackupResponse
from app.schemas.recovery_test import RecoveryTestRequest, RecoveryTestResponse
from app.services.backup_service import BackupService
from app.services.recovery_service import RecoveryValidationService

router = APIRouter(prefix="/backups", tags=["Backups"])


def get_backup_service(db: Session = Depends(get_db)) -> BackupService:
    return BackupService(BackupRepository(db), AuditLogRepository(db))


def get_recovery_service(db: Session = Depends(get_db)) -> RecoveryValidationService:
    return RecoveryValidationService(
        RecoveryTestRepository(db),
        BackupRepository(db),
        AuditLogRepository(db),
    )


@router.get("", response_model=BackupListResponse)
def list_backups(
    backup_status: str | None = Query(default=None, alias="status"),
    backup_type: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: BackupService = Depends(get_backup_service),
) -> BackupListResponse:
    return service.list_backups(status=backup_status, backup_type=backup_type, limit=limit)


@router.post("", response_model=BackupResponse, status_code=status.HTTP_201_CREATED)
def create_backup(
    payload: BackupCreateRequest,
    current_user: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS")),
    service: BackupService = Depends(get_backup_service),
) -> BackupResponse:
    return service.create_backup(
        payload,
        initiated_by=current_user.user_id,
        actor_username=current_user.username,
    )


@router.get("/{backup_id}", response_model=BackupResponse)
def get_backup(
    backup_id: int,
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: BackupService = Depends(get_backup_service),
) -> BackupResponse:
    try:
        return service.get_backup(backup_id)
    except ResourceNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/{backup_id}/restore-test", response_model=RecoveryTestResponse, status_code=status.HTTP_201_CREATED)
def restore_test_backup(
    backup_id: int,
    test_database_name: str = Query(default="clouddb_sentinel_recovery_test"),
    current_user: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS")),
    recovery_service: RecoveryValidationService = Depends(get_recovery_service),
) -> RecoveryTestResponse:
    try:
        return recovery_service.run_recovery_test(
            RecoveryTestRequest(backup_id=backup_id, test_database_name=test_database_name),
            executed_by=current_user.user_id,
            actor_username=current_user.username,
        )
    except ResourceNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
