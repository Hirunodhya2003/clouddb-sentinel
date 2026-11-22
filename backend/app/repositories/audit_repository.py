# Owner: Member 10
"""Repository for querying and appending immutable audit_logs records."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


class AuditLogRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_logs(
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
    ) -> tuple[list[AuditLog], int]:
        stmt = select(AuditLog)
        count_stmt = select(func.count(AuditLog.audit_id))

        filters = []
        if table_name:
            filters.append(AuditLog.table_name == table_name)
        if action_type:
            filters.append(AuditLog.action_type == action_type.upper())
        if changed_by is not None:
            filters.append(AuditLog.changed_by == changed_by)
        if record_id:
            filters.append(AuditLog.record_id == str(record_id))
        if date_from:
            filters.append(AuditLog.created_at >= date_from)
        if date_to:
            filters.append(AuditLog.created_at <= date_to)
        if search:
            pattern = f"%{search.strip()}%"
            filters.append(
                or_(
                    AuditLog.table_name.ilike(pattern),
                    AuditLog.record_id.ilike(pattern),
                    AuditLog.summary.ilike(pattern),
                    AuditLog.db_user.ilike(pattern),
                )
            )

        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        total = int(self.db.execute(count_stmt).scalar_one() or 0)
        offset = (page - 1) * page_size
        items = list(
            self.db.execute(
                stmt.order_by(desc(AuditLog.created_at), desc(AuditLog.audit_id))
                .offset(offset)
                .limit(page_size)
            ).scalars().all()
        )
        return items, total

    def get_by_id(self, audit_id: int) -> AuditLog | None:
        return self.db.get(AuditLog, audit_id)

    def create(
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
    ) -> AuditLog:
        entry = AuditLog(
            table_name=table_name,
            record_id=str(record_id),
            action_type=action_type.upper(),
            old_values=old_values,
            new_values=new_values,
            changed_by=changed_by,
            db_user=db_user,
            ip_address=ip_address,
            user_agent=user_agent,
            summary=summary,
        )
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def get_summary(self) -> dict[str, Any]:
        total = int(self.db.execute(select(func.count(AuditLog.audit_id))).scalar_one() or 0)
        latest = self.db.execute(select(func.max(AuditLog.created_at))).scalar_one()

        action_rows = self.db.execute(
            select(AuditLog.action_type, func.count(AuditLog.audit_id)).group_by(AuditLog.action_type)
        ).all()
        table_rows = self.db.execute(
            select(AuditLog.table_name, func.count(AuditLog.audit_id)).group_by(AuditLog.table_name)
        ).all()

        return {
            "total_events": total,
            "by_action": {str(action): int(count) for action, count in action_rows},
            "by_table": {str(table): int(count) for table, count in table_rows},
            "latest_event_at": latest,
        }
