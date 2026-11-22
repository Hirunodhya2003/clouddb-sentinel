# Owner: Member 10 / Core Exceptions
"""Domain-specific exception hierarchy for CloudDB Sentinel."""

from fastapi import HTTPException, status


class SentinelError(Exception):
    """Base domain error."""


class ResourceNotFoundError(SentinelError):
    """Raised when an audit log, backup, or recovery test cannot be found."""


class BackupExecutionError(SentinelError):
    """Raised when a backup or checksum operation fails."""


class RecoveryValidationError(SentinelError):
    """Raised when an isolated recovery test fails validation."""


def raise_not_found(resource: str, identifier: object) -> None:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"{resource} '{identifier}' not found.",
    )
