# Owner: Member 10
"""Pydantic schemas for Isolated Database Recovery Test API."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class RecoveryTestRequest(BaseModel):
    backup_id: int = Field(..., ge=1)
    test_database_name: str = Field(
        default="clouddb_sentinel_recovery_test",
        min_length=3,
        max_length=100,
        pattern=r"^[a-zA-Z0-9_]+$",
    )


class RecoveryTestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    recovery_test_id: int
    backup_id: int
    test_database_name: str
    status: str
    tables_verified: int
    rows_verified: int
    checksum_matched: bool
    duration_seconds: float
    executed_by: int | None = None
    started_at: datetime
    completed_at: datetime | None = None
    validation_report: dict[str, Any] | None = None
    error_message: str | None = None
    created_at: datetime


class RecoveryTestListResponse(BaseModel):
    items: list[RecoveryTestResponse]
    total: int
    passed_count: int
    failed_count: int
    pass_rate_percent: float
