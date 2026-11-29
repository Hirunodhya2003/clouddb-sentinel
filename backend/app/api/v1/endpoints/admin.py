# Owner: Member 10
"""FastAPI v1 endpoints for System Settings & Database Administration (RBAC-protected)."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.permissions import AuthenticatedUser, require_permissions
from app.database.session import get_db
from app.repositories.audit_repository import AuditLogRepository
from app.repositories.backup_repository import BackupRepository
from app.repositories.recovery_repository import RecoveryTestRepository
from app.schemas.admin import (
    DatabaseAdminOverviewResponse,
    SystemSettingsResponse,
    SystemSettingsUpdateRequest,
)
from app.services.admin_service import SystemAdministrationService

router = APIRouter(prefix="/system", tags=["System Administration"])


def get_admin_service(db: Session = Depends(get_db)) -> SystemAdministrationService:
    return SystemAdministrationService(
        AuditLogRepository(db),
        BackupRepository(db),
        RecoveryTestRepository(db),
    )


@router.get("/settings", response_model=SystemSettingsResponse)
def get_system_settings(
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: SystemAdministrationService = Depends(get_admin_service),
) -> SystemSettingsResponse:
    return service.get_system_settings()


@router.put("/settings", response_model=SystemSettingsResponse)
def update_system_settings(
    payload: SystemSettingsUpdateRequest,
    current_user: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS")),
    service: SystemAdministrationService = Depends(get_admin_service),
) -> SystemSettingsResponse:
    return service.update_system_settings(
        payload,
        changed_by=current_user.user_id,
        actor_username=current_user.username,
    )


@router.get("/database-overview", response_model=DatabaseAdminOverviewResponse)
def get_database_admin_overview(
    _: AuthenticatedUser = Depends(require_permissions("MANAGE_SETTINGS", "VIEW_AUDIT_LOGS")),
    service: SystemAdministrationService = Depends(get_admin_service),
) -> DatabaseAdminOverviewResponse:
    return service.get_database_admin_overview()
