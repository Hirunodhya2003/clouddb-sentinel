# Owner: Member 10
"""Repository for managing MySQL backup_records."""

from __future__ import annotations

from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.models.backup_record import BackupRecord


class BackupRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_backups(
        self,
        *,
        status: str | None = None,
        backup_type: str | None = None,
        limit: int = 50,
    ) -> tuple[list[BackupRecord], int]:
        stmt = select(BackupRecord)
        count_stmt = select(func.count(BackupRecord.backup_id))

        filters = []
        if status:
            filters.append(BackupRecord.status == status.upper())
        if backup_type:
            filters.append(BackupRecord.backup_type == backup_type.upper())

        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        total = int(self.db.execute(count_stmt).scalar_one() or 0)
        items = list(
            self.db.execute(
                stmt.order_by(desc(BackupRecord.started_at), desc(BackupRecord.backup_id)).limit(limit)
            ).scalars().all()
        )
        return items, total

    def get_by_id(self, backup_id: int) -> BackupRecord | None:
        return self.db.get(BackupRecord, backup_id)

    def create(self, record: BackupRecord) -> BackupRecord:
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def update(self, record: BackupRecord) -> BackupRecord:
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def get_storage_totals(self) -> tuple[int, int]:
        total_bytes = int(
            self.db.execute(select(func.coalesce(func.sum(BackupRecord.file_size_bytes), 0))).scalar_one() or 0
        )
        verified_count = int(
            self.db.execute(
                select(func.count(BackupRecord.backup_id)).where(BackupRecord.status == "VERIFIED")
            ).scalar_one()
            or 0
        )
        return total_bytes, verified_count
