# Owner: Member 10
"""SQLAlchemy ORM model for MySQL backup records."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import BigInteger, DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base

BigIntPK = BigInteger().with_variant(Integer, "sqlite")


class BackupRecord(Base):
    __tablename__ = "backup_records"

    backup_id: Mapped[int] = mapped_column(BigIntPK, primary_key=True, autoincrement=True)
    backup_name: Mapped[str] = mapped_column(String(150), nullable=False, unique=True)
    backup_type: Mapped[str] = mapped_column(String(32), nullable=False, default="FULL", index=True)
    database_name: Mapped[str] = mapped_column(String(100), nullable=False, default="clouddb_sentinel")
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    compression: Mapped[str] = mapped_column(String(20), nullable=False, default="gzip")
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="PENDING", index=True)
    initiated_by: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    started_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), default=datetime.utcnow
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), default=datetime.utcnow
    )
