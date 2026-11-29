# Owner: Member 10
"""SQLAlchemy ORM model for isolated database recovery validation tests."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, BigInteger, Boolean, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base

BigIntPK = BigInteger().with_variant(Integer, "sqlite")


class RecoveryTest(Base):
    __tablename__ = "recovery_tests"

    recovery_test_id: Mapped[int] = mapped_column(BigIntPK, primary_key=True, autoincrement=True)
    backup_id: Mapped[int] = mapped_column(
        BigIntPK,
        ForeignKey("backup_records.backup_id", onupdate="CASCADE", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    test_database_name: Mapped[str] = mapped_column(
        String(100), nullable=False, default="clouddb_sentinel_recovery_test"
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="PENDING", index=True)
    tables_verified: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rows_verified: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    checksum_matched: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    duration_seconds: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    executed_by: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    started_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), default=datetime.utcnow
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    validation_report: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), default=datetime.utcnow
    )
