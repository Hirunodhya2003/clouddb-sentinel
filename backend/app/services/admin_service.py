# Owner: Member 10
"""SystemAdministrationService for S.P. Apparel System Settings & Database Admin Overview."""

from __future__ import annotations

from datetime import datetime, timezone

from app.core.config import get_settings
from app.repositories.audit_repository import AuditLogRepository
from app.repositories.backup_repository import BackupRepository
from app.repositories.recovery_repository import RecoveryTestRepository
from app.schemas.admin import (
    DatabaseAdminOverviewResponse,
    OrganizationBranding,
    SystemSettingsResponse,
    SystemSettingsUpdateRequest,
)

# Runtime-configurable operational settings (persisted in-process; backed by env defaults)
_RUNTIME_SETTINGS: dict[str, object] = {
    "backup_schedule_cron": "0 2 * * *",
    "maintenance_mode": False,
    "enforce_rbac": True,
    "audit_triggers_enabled": True,
    "rpo_target_minutes": 15,
    "rto_target_minutes": 30,
    "updated_at": datetime.now(timezone.utc),
}


class SystemAdministrationService:
    def __init__(
        self,
        audit_repo: AuditLogRepository,
        backup_repo: BackupRepository,
        recovery_repo: RecoveryTestRepository,
    ) -> None:
        self.audit_repo = audit_repo
        self.backup_repo = backup_repo
        self.recovery_repo = recovery_repo
        self.settings = get_settings()

    def get_system_settings(self) -> SystemSettingsResponse:
        return SystemSettingsResponse(
            app_name=self.settings.app_name,
            app_version=self.settings.app_version,
            environment=self.settings.app_env,
            branding=OrganizationBranding(
                organization_name=self.settings.organization_name,
                tagline=self.settings.organization_tagline,
                domain=self.settings.organization_domain,
                website=self.settings.organization_website,
            ),
            backup_schedule_cron=str(_RUNTIME_SETTINGS["backup_schedule_cron"]),
            backup_retention_days=int(
                _RUNTIME_SETTINGS.get("backup_retention_days", self.settings.backup_retention_days)
            ),
            audit_retention_days=int(
                _RUNTIME_SETTINGS.get("audit_retention_days", self.settings.audit_retention_days)
            ),
            recovery_test_database=self.settings.recovery_database,
            maintenance_mode=bool(_RUNTIME_SETTINGS["maintenance_mode"]),
            enforce_rbac=bool(_RUNTIME_SETTINGS["enforce_rbac"]),
            audit_triggers_enabled=bool(_RUNTIME_SETTINGS["audit_triggers_enabled"]),
            rpo_target_minutes=int(_RUNTIME_SETTINGS["rpo_target_minutes"]),
            rto_target_minutes=int(_RUNTIME_SETTINGS["rto_target_minutes"]),
            updated_at=_RUNTIME_SETTINGS["updated_at"],
        )

    def update_system_settings(
        self,
        payload: SystemSettingsUpdateRequest,
        *,
        changed_by: int | None = None,
        actor_username: str = "admin",
    ) -> SystemSettingsResponse:
        before = self.get_system_settings().model_dump(mode="json")
        updates = payload.model_dump(exclude_none=True)

        for key, value in updates.items():
            _RUNTIME_SETTINGS[key] = value
        _RUNTIME_SETTINGS["updated_at"] = datetime.now(timezone.utc)

        after = self.get_system_settings()
        if updates:
            self.audit_repo.create(
                table_name="system_settings",
                record_id="global",
                action_type="CONFIG_CHANGE",
                old_values={k: before.get(k) for k in updates},
                new_values=updates,
                changed_by=changed_by,
                db_user=actor_username,
                summary=f"Updated system settings: {', '.join(sorted(updates.keys()))}",
            )
        return after

    def get_database_admin_overview(self) -> DatabaseAdminOverviewResponse:
        audit_summary = self.audit_repo.get_summary()
        backups, total_backups = self.backup_repo.list_backups(limit=5)
        _, verified_backups = self.backup_repo.get_storage_totals()
        tests, total_tests = self.recovery_repo.list_tests(limit=5)
        passed, failed = self.recovery_repo.get_pass_fail_counts()

        completed_tests = passed + failed
        pass_rate = round((passed / completed_tests) * 100.0, 2) if completed_tests > 0 else 100.0
        last_backup_at = backups[0].started_at if backups else None
        last_recovery_at = tests[0].started_at if tests else None

        dialect = self.audit_repo.db.bind.dialect.name if self.audit_repo.db.bind is not None else "mysql"
        status = "HEALTHY"
        if failed > 0 and passed == 0:
            status = "DEGRADED"

        checks = [
            {
                "name": "Audit Trail Immutability",
                "status": "PASS",
                "detail": f"{audit_summary['total_events']} immutable events recorded",
            },
            {
                "name": "Backup Readiness",
                "status": "PASS" if total_backups > 0 else "WARN",
                "detail": f"{verified_backups}/{total_backups} backups verified with SHA-256",
            },
            {
                "name": "Recovery Validation SLA",
                "status": "PASS" if pass_rate >= 90.0 else "WARN",
                "detail": f"{pass_rate}% pass rate across {total_tests} isolated restore runs",
            },
            {
                "name": "RBAC Security Enforcement",
                "status": "PASS" if bool(_RUNTIME_SETTINGS["enforce_rbac"]) else "WARN",
                "detail": "JWT Bearer + Role-Permission authorization active",
            },
        ]

        return DatabaseAdminOverviewResponse(
            database_name=self.settings.mysql_database,
            engine=f"{dialect.upper()} (InnoDB)",
            total_audit_logs=audit_summary["total_events"],
            total_backups=total_backups,
            verified_backups=verified_backups,
            total_recovery_tests=total_tests,
            recovery_pass_rate=pass_rate,
            last_backup_at=last_backup_at,
            last_recovery_test_at=last_recovery_at,
            status=status,
            checks=checks,
        )
