# Owner: Member 10 / Core Config
"""Centralized production configuration for CloudDB Sentinel (S.P. Apparel)."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("APP_NAME", "CloudDB Sentinel — S.P. Apparel Inventory")
    app_env: str = os.getenv("APP_ENV", "production")
    app_version: str = os.getenv("APP_VERSION", "1.0.0")
    organization_name: str = os.getenv("ORG_NAME", "S.P. Apparels Ltd.")
    organization_tagline: str = os.getenv("ORG_TAGLINE", "Dressing the Future")
    organization_domain: str = os.getenv("ORG_DOMAIN", "Fabric & Accessories Inventory")
    organization_website: str = os.getenv("ORG_WEBSITE", "https://www.s-p-apparels.com")

    jwt_secret: str = os.getenv("JWT_SECRET", "sp-apparel-sentinel-dev-secret-change-in-prod")
    jwt_algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")
    jwt_expire_minutes: int = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))

    mysql_host: str = os.getenv("MYSQL_HOST", "127.0.0.1")
    mysql_port: int = int(os.getenv("MYSQL_PORT", "3306"))
    mysql_database: str = os.getenv("MYSQL_DATABASE", "clouddb_sentinel")
    mysql_user: str = os.getenv("MYSQL_USER", "root")
    mysql_password: str = os.getenv("MYSQL_PASSWORD", "")

    recovery_mysql_host: str = os.getenv("MYSQL_RECOVERY_HOST", os.getenv("MYSQL_HOST", "127.0.0.1"))
    recovery_mysql_port: int = int(os.getenv("MYSQL_RECOVERY_PORT", os.getenv("MYSQL_PORT", "3306")))
    recovery_database: str = os.getenv("MYSQL_RECOVERY_DATABASE", "clouddb_sentinel_recovery_test")

    backup_dir: str = field(
        default_factory=lambda: os.getenv("BACKUP_DIR", str(Path(__file__).resolve().parents[3] / "backups"))
    )
    backup_retention_days: int = int(os.getenv("BACKUP_RETENTION_DAYS", "14"))
    audit_retention_days: int = int(os.getenv("AUDIT_RETENTION_DAYS", "365"))
    log_level: str = os.getenv("LOG_LEVEL", "INFO")

    cors_origins: list[str] = field(
        default_factory=lambda: [
            origin.strip()
            for origin in os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:3000,http://localhost:80,http://localhost",
            ).split(",")
            if origin.strip()
        ]
    )


def get_settings() -> Settings:
    return Settings()
