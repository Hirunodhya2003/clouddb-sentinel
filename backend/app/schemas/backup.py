# Owner: Member 10
"""Pydantic schemas for Backup Management API."""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class BackupCreateRequest(BaseModel):
    backup_type: Literal["FULL", "INCREMENTAL", "SCHEMA_ONLY", "PRE_DEPLOYMENT"] = "FULL"
    notes: str | None = Field(default=None, max_length=1000)


class BackupResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    backup_id: int
    backup_name: str
    backup_type: str
    database_name: str
    file_path: str
    file_size_bytes: int
    checksum_sha256: str | None = None
    compression: str = "gzip"
    status: str
    initiated_by: int | None = None
    started_at: datetime
    completed_at: datetime | None = None
    notes: str | None = None
    created_at: datetime


class BackupListResponse(BaseModel):
    items: list[BackupResponse]
    total: int
    latest_completed: BackupResponse | None = None
    total_storage_bytes: int = 0
