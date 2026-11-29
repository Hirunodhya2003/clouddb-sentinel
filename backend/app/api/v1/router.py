# Owner: Member 01 / Integrated by Member 10 for Production Readiness
"""Central API v1 router aggregator for CloudDB Sentinel (S.P. Apparel)."""

from __future__ import annotations

import importlib
import logging

from fastapi import APIRouter

logger = logging.getLogger("clouddb_sentinel.router")

api_router = APIRouter()

# Core & Member 10 routers (always mounted)
_REQUIRED_ROUTERS = [
    "app.api.v1.endpoints.auth",
    "app.api.v1.endpoints.audit_logs",
    "app.api.v1.endpoints.backups",
    "app.api.v1.endpoints.recovery_tests",
    "app.api.v1.endpoints.admin",
]

# Feature routers from Members 01–09 (mounted safely if implemented)
_OPTIONAL_ROUTERS = [
    "app.api.v1.endpoints.users",
    "app.api.v1.endpoints.roles",
    "app.api.v1.endpoints.products",
    "app.api.v1.endpoints.categories",
    "app.api.v1.endpoints.schema_viewer",
    "app.api.v1.endpoints.variants",
    "app.api.v1.endpoints.sizes",
    "app.api.v1.endpoints.colors",
    "app.api.v1.endpoints.views_explorer",
    "app.api.v1.endpoints.suppliers",
    "app.api.v1.endpoints.purchases",
    "app.api.v1.endpoints.inventory",
    "app.api.v1.endpoints.index_manager",
    "app.api.v1.endpoints.customers",
    "app.api.v1.endpoints.integrity_check",
    "app.api.v1.endpoints.sales",
    "app.api.v1.endpoints.concurrency_test",
    "app.api.v1.endpoints.stock_movements",
    "app.api.v1.endpoints.audit_reports",
    "app.api.v1.endpoints.dashboard",
    "app.api.v1.endpoints.reports",
    "app.api.v1.endpoints.query_analyzer",
    "app.api.v1.endpoints.performance_monitor",
]

for module_path in _REQUIRED_ROUTERS:
    mod = importlib.import_module(module_path)
    api_router.include_router(mod.router)

for module_path in _OPTIONAL_ROUTERS:
    try:
        mod = importlib.import_module(module_path)
        router = getattr(mod, "router", None)
        if router is not None:
            api_router.include_router(router)
    except Exception as exc:  # pragma: no cover
        logger.debug("Skipping optional router %s: %s", module_path, exc)
