# Owner: Member 10
"""Business logic for immutable Audit Log querying, filtering, and recording."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from app.core.exceptions import ResourceNotFoundError
from app.repositories.audit_repository import AuditLogRepository
from app.schemas.audit_log import (
    AuditLogListResponse,
    AuditLogResponse,
    AuditLogSummaryResponse,
)


class AuditLogService:
    def __init__(self, repo: AuditLogRepository) -> None:
        self.repo = repo

    def list_audit_logs(
        self,
        *,
        table_name: str | None = None,
        action_type: str | None = None,
        changed_by: int | None = None,
        record_id: str | None = None,
        search: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        page: int = 1,
        page_size: int = 25,
    ) -> AuditLogListResponse:
        items, total = self.repo.list_logs(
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
        return AuditLogListResponse(
            items=[AuditLogResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
        )

    def get_audit_log(self, audit_id: int) -> AuditLogResponse:
        entry = self.repo.get_by_id(audit_id)
        if entry is None:
            raise ResourceNotFoundError(f"Audit log #{audit_id} not found.")
        return AuditLogResponse.model_validate(entry)

    def get_summary(self) -> AuditLogSummaryResponse:
        return AuditLogSummaryResponse(**self.repo.get_summary())

    def record_event(
        self,
        *,
        table_name: str,
        record_id: str,
        action_type: str,
        old_values: dict[str, Any] | None = None,
        new_values: dict[str, Any] | None = None,
        changed_by: int | None = None,
        db_user: str = "app_service",
        ip_address: str | None = None,
        user_agent: str | None = None,
        summary: str | None = None,
    ) -> AuditLogResponse:
        entry = self.repo.create(
            table_name=table_name,
            record_id=record_id,
            action_type=action_type,
            old_values=old_values,
            new_values=new_values,
            changed_by=changed_by,
            db_user=db_user,
            ip_address=ip_address,
            user_agent=user_agent,
            summary=summary,
        )
        return AuditLogResponse.model_validate(entry)
