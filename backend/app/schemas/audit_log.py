# Owner: Member 10
"""Pydantic schemas for Audit Logs API."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    audit_id: int
    table_name: str
    record_id: str
    action_type: str
    old_values: dict[str, Any] | None = None
    new_values: dict[str, Any] | None = None
    changed_by: int | None = None
    db_user: str = "system"
    ip_address: str | None = None
    user_agent: str | None = None
    summary: str | None = None
    created_at: datetime


class AuditLogListResponse(BaseModel):
    items: list[AuditLogResponse]
    total: int
    page: int
    page_size: int


class AuditLogSummaryResponse(BaseModel):
    total_events: int
    by_action: dict[str, int]
    by_table: dict[str, int]
    latest_event_at: datetime | None = None
