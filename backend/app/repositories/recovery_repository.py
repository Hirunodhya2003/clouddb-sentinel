# Owner: Member 10
"""Repository for isolated database recovery_tests records."""

from __future__ import annotations

from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.models.recovery_test import RecoveryTest


class RecoveryTestRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_tests(
        self,
        *,
        backup_id: int | None = None,
        status: str | None = None,
        limit: int = 50,
    ) -> tuple[list[RecoveryTest], int]:
        stmt = select(RecoveryTest)
        count_stmt = select(func.count(RecoveryTest.recovery_test_id))

        filters = []
        if backup_id is not None:
            filters.append(RecoveryTest.backup_id == backup_id)
        if status:
            filters.append(RecoveryTest.status == status.upper())

        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        total = int(self.db.execute(count_stmt).scalar_one() or 0)
        items = list(
            self.db.execute(
                stmt.order_by(desc(RecoveryTest.started_at), desc(RecoveryTest.recovery_test_id)).limit(limit)
            ).scalars().all()
        )
        return items, total

    def get_by_id(self, recovery_test_id: int) -> RecoveryTest | None:
        return self.db.get(RecoveryTest, recovery_test_id)

    def create(self, record: RecoveryTest) -> RecoveryTest:
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def update(self, record: RecoveryTest) -> RecoveryTest:
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def get_pass_fail_counts(self) -> tuple[int, int]:
        passed = int(
            self.db.execute(
                select(func.count(RecoveryTest.recovery_test_id)).where(RecoveryTest.status == "PASSED")
            ).scalar_one()
            or 0
        )
        failed = int(
            self.db.execute(
                select(func.count(RecoveryTest.recovery_test_id)).where(RecoveryTest.status == "FAILED")
            ).scalar_one()
            or 0
        )
        return passed, failed
