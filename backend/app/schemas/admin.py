# Owner: Member 10
"""Pydantic schemas for System Settings & Database Administration API."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class OrganizationBranding(BaseModel):
    organization_name: str
    tagline: str
    domain: str
    website: str
    primary_color: str = "#0B1F4B"
    accent_color: str = "#1D5BB8"


class SystemSettingsResponse(BaseModel):
    app_name: str
    app_version: str
    environment: str
    branding: OrganizationBranding
    backup_schedule_cron: str
    backup_retention_days: int
    audit_retention_days: int
    recovery_test_database: str
    maintenance_mode: bool
    enforce_rbac: bool
    audit_triggers_enabled: bool
    rpo_target_minutes: int
    rto_target_minutes: int
    updated_at: datetime


class SystemSettingsUpdateRequest(BaseModel):
    backup_schedule_cron: str | None = Field(default=None, max_length=64)
    backup_retention_days: int | None = Field(default=None, ge=1, le=365)
    audit_retention_days: int | None = Field(default=None, ge=30, le=3650)
    maintenance_mode: bool | None = None
    enforce_rbac: bool | None = None
    audit_triggers_enabled: bool | None = None
    rpo_target_minutes: int | None = Field(default=None, ge=1, le=1440)
    rto_target_minutes: int | None = Field(default=None, ge=1, le=1440)


class DatabaseAdminOverviewResponse(BaseModel):
    database_name: str
    engine: str
    total_audit_logs: int
    total_backups: int
    verified_backups: int
    total_recovery_tests: int
    recovery_pass_rate: float
    last_backup_at: datetime | None = None
    last_recovery_test_at: datetime | None = None
    status: str = "HEALTHY"
    checks: list[dict[str, Any]] = Field(default_factory=list)
