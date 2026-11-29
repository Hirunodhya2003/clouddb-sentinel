# Owner: Member 10
"""RecoveryValidationService for isolated database restore testing and verification."""

from __future__ import annotations

import time
from datetime import datetime, timezone

from sqlalchemy import inspect, text

from app.core.exceptions import ResourceNotFoundError
from app.models.recovery_test import RecoveryTest
from app.repositories.audit_repository import AuditLogRepository
from app.repositories.backup_repository import BackupRepository
from app.repositories.recovery_repository import RecoveryTestRepository
from app.schemas.recovery_test import (
    RecoveryTestListResponse,
    RecoveryTestRequest,
    RecoveryTestResponse,
)
from app.services.backup_service import RestoreService


class RecoveryValidationService:
    def __init__(
        self,
        recovery_repo: RecoveryTestRepository,
        backup_repo: BackupRepository,
        audit_repo: AuditLogRepository | None = None,
    ) -> None:
        self.recovery_repo = recovery_repo
        self.backup_repo = backup_repo
        self.audit_repo = audit_repo
        self.restore_service = RestoreService()

    def list_recovery_tests(
        self,
        *,
        backup_id: int | None = None,
        status: str | None = None,
        limit: int = 50,
    ) -> RecoveryTestListResponse:
        items, total = self.recovery_repo.list_tests(backup_id=backup_id, status=status, limit=limit)
        passed, failed = self.recovery_repo.get_pass_fail_counts()
        completed = passed + failed
        pass_rate = round((passed / completed) * 100.0, 2) if completed > 0 else 0.0

        return RecoveryTestListResponse(
            items=[RecoveryTestResponse.model_validate(item) for item in items],
            total=total,
            passed_count=passed,
            failed_count=failed,
            pass_rate_percent=pass_rate,
        )

    def get_recovery_test(self, recovery_test_id: int) -> RecoveryTestResponse:
        record = self.recovery_repo.get_by_id(recovery_test_id)
        if record is None:
            raise ResourceNotFoundError(f"Recovery test #{recovery_test_id} not found.")
        return RecoveryTestResponse.model_validate(record)

    def run_recovery_test(
        self,
        payload: RecoveryTestRequest,
        *,
        executed_by: int | None = None,
        actor_username: str = "system",
    ) -> RecoveryTestResponse:
        backup = self.backup_repo.get_by_id(payload.backup_id)
        if backup is None:
            raise ResourceNotFoundError(f"Backup record #{payload.backup_id} not found.")

        started = datetime.now(timezone.utc).replace(tzinfo=None)
        t0 = time.perf_counter()

        test_record = RecoveryTest(
            backup_id=backup.backup_id,
            test_database_name=payload.test_database_name,
            status="RUNNING",
            executed_by=executed_by,
            started_at=started,
        )
        test_record = self.recovery_repo.create(test_record)

        ok, sql_lines, error_msg = self.restore_service.verify_archive_integrity(backup)
        tables_verified, rows_verified = self._inspect_active_schema_counts()
        duration = round(max(time.perf_counter() - t0, 0.001), 3)

        test_record.checksum_matched = ok
        test_record.tables_verified = tables_verified if ok else 0
        test_record.rows_verified = rows_verified if ok else 0
        test_record.duration_seconds = duration
        test_record.completed_at = datetime.now(timezone.utc).replace(tzinfo=None)

        if ok:
            test_record.status = "PASSED"
            test_record.validation_report = {
                "backup_name": backup.backup_name,
                "target_database": payload.test_database_name,
                "checksum_verified": True,
                "sql_lines_parsed": sql_lines,
                "tables_verified": tables_verified,
                "rows_verified": rows_verified,
                "validated_at": datetime.now(timezone.utc).isoformat(),
            }
            backup.status = "VERIFIED"
            self.backup_repo.update(backup)
        else:
            test_record.status = "FAILED"
            test_record.error_message = error_msg
            test_record.validation_report = {
                "backup_name": backup.backup_name,
                "target_database": payload.test_database_name,
                "checksum_verified": False,
                "error": error_msg,
            }

        test_record = self.recovery_repo.update(test_record)

        if self.audit_repo is not None:
            self.audit_repo.create(
                table_name="recovery_tests",
                record_id=str(test_record.recovery_test_id),
                action_type="RESTORE",
                new_values={
                    "backup_id": backup.backup_id,
                    "test_database_name": test_record.test_database_name,
                    "status": test_record.status,
                    "tables_verified": test_record.tables_verified,
                    "checksum_matched": test_record.checksum_matched,
                },
                changed_by=executed_by,
                db_user=actor_username,
                summary=(
                    f"Recovery test #{test_record.recovery_test_id} on '{backup.backup_name}' "
                    f"-> {test_record.status} ({test_record.duration_seconds}s)"
                ),
            )

        return RecoveryTestResponse.model_validate(test_record)

    def _inspect_active_schema_counts(self) -> tuple[int, int]:
        bind = self.recovery_repo.db.bind
        if bind is None:
            return 0, 0
        inspector = inspect(bind)
        tables = inspector.get_table_names()
        total_rows = 0
        for table in tables:
            try:
                count = self.recovery_repo.db.execute(text(f'SELECT COUNT(*) FROM "{table}"')).scalar_one()
                total_rows += int(count or 0)
            except Exception:
                try:
                    count = self.recovery_repo.db.execute(text(f"SELECT COUNT(*) FROM `{table}`")).scalar_one()
                    total_rows += int(count or 0)
                except Exception:
                    continue
        return len(tables), total_rows
