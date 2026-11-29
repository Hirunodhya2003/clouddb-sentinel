# Owner: Member 10
"""FastAPI v1 endpoints for Audit Logs (RBAC-protected)."""

from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.exceptions import ResourceNotFoundError
from app.core.permissions import AuthenticatedUser, require_permissions
from app.database.session import get_db
from app.repositories.audit_repository import AuditLogRepository
from app.schemas.audit_log import (
    AuditLogListResponse,
    AuditLogResponse,
    AuditLogSummaryResponse,
)
from app.services.audit_service import AuditLogService

router = APIRouter(prefix="/audit-logs", tags=["Audit Logs"])


def get_audit_service(db: Session = Depends(get_db)) -> AuditLogService:
    return AuditLogService(AuditLogRepository(db))


@router.get("", response_model=AuditLogListResponse)
def list_audit_logs(
    table_name: str | None = Query(default=None),
    action_type: str | None = Query(default=None),
    changed_by: int | None = Query(default=None, ge=1),
    record_id: str | None = Query(default=None),
    search: str | None = Query(default=None),
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=200),
    _: AuthenticatedUser = Depends(require_permissions("VIEW_AUDIT_LOGS")),
    service: AuditLogService = Depends(get_audit_service),
) -> AuditLogListResponse:
    return service.list_audit_logs(
        table_name=table_name,
        action_type=action_type,
        changed_by=changed_by,
        record_id=record_id,
        search=search,
        date_from=date_from,
        date_to=date_to,
        page=page,
        page_size=page_size,
    )


@router.get("/summary", response_model=AuditLogSummaryResponse)
def get_audit_summary(
    _: AuthenticatedUser = Depends(require_permissions("VIEW_AUDIT_LOGS")),
    service: AuditLogService = Depends(get_audit_service),
) -> AuditLogSummaryResponse:
    return service.get_summary()


@router.get("/{audit_id}", response_model=AuditLogResponse)
def get_audit_log_detail(
    audit_id: int,
    _: AuthenticatedUser = Depends(require_permissions("VIEW_AUDIT_LOGS")),
    service: AuditLogService = Depends(get_audit_service),
) -> AuditLogResponse:
    try:
        return service.get_audit_log(audit_id)
    except ResourceNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
