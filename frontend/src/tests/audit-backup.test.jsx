// @vitest-environment jsdom
// Owner: Member 10
import React from "react";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import SPApparelLogo from "../components/branding/SPApparelLogo";
import AuditLogList from "../pages/audit-logs/AuditLogList";
import BackupManagement from "../pages/database-admin/BackupManagement";
import RecoveryTest from "../pages/database-admin/RecoveryTest";
import SystemSettings from "../pages/settings/SystemSettings";

import auditService from "../services/auditService";
import backupService from "../services/backupService";
import recoveryService from "../services/recoveryService";
import adminService from "../services/adminService";

vi.mock("../services/auditService", () => ({
  default: {
    getAuditLogs: vi.fn(),
    getAuditLogById: vi.fn(),
    getAuditSummary: vi.fn(),
  },
}));

vi.mock("../services/backupService", () => ({
  default: {
    listBackups: vi.fn(),
    createBackup: vi.fn(),
    runRestoreTest: vi.fn(),
  },
}));

vi.mock("../services/recoveryService", () => ({
  default: {
    listRecoveryTests: vi.fn(),
    runRecoveryTest: vi.fn(),
  },
}));

vi.mock("../services/adminService", () => ({
  default: {
    getSystemSettings: vi.fn(),
    updateSystemSettings: vi.fn(),
    getDatabaseOverview: vi.fn(),
  },
}));

describe("Member 10 — S.P. Apparel Auditing, Backup, Recovery & Settings UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the S.P. Apparels Ltd. brand logo lockup", () => {
    render(<SPApparelLogo />);
    expect(screen.getByText(/S\.P\. APPARELS Ltd\./i)).toBeInTheDocument();
    expect(screen.getByText(/Dressing The Future/i)).toBeInTheDocument();
  });

  it("renders AuditLogList with fetched immutable events", async () => {
    auditService.getAuditLogs.mockResolvedValue({
      items: [
        {
          audit_id: 1,
          table_name: "products",
          record_id: "42",
          action_type: "INSERT",
          db_user: "sp_admin",
          summary: "Created Cotton Interlock 180GSM",
          created_at: "2026-11-28T09:00:00Z",
        },
      ],
      total: 1,
      page: 1,
      page_size: 20,
    });
    auditService.getAuditSummary.mockResolvedValue({
      total_events: 1,
      by_action: { INSERT: 1 },
      by_table: { products: 1 },
      latest_event_at: "2026-11-28T09:00:00Z",
    });

    render(
      <MemoryRouter>
        <AuditLogList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Created Cotton Interlock 180GSM/i)).toBeInTheDocument();
    });
  });

  it("renders BackupManagement history table and summary cards", async () => {
    backupService.listBackups.mockResolvedValue({
      items: [
        {
          backup_id: 10,
          backup_name: "sp_apparel_clouddb_sentinel_full_20261128",
          backup_type: "FULL",
          status: "VERIFIED",
          file_size_bytes: 524288,
          checksum_sha256: "a".repeat(64),
          started_at: "2026-11-28T02:00:00Z",
        },
      ],
      total: 1,
      total_storage_bytes: 524288,
      latest_completed: {
        backup_id: 10,
        status: "VERIFIED",
        started_at: "2026-11-28T02:00:00Z",
      },
    });

    render(
      <MemoryRouter>
        <BackupManagement />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/sp_apparel_clouddb_sentinel_full_20261128/i)).toBeInTheDocument();
    });
  });

  it("renders RecoveryTest results and pass rate", async () => {
    recoveryService.listRecoveryTests.mockResolvedValue({
      items: [
        {
          recovery_test_id: 5,
          backup_id: 10,
          test_database_name: "clouddb_sentinel_recovery_test",
          status: "PASSED",
          tables_verified: 18,
          rows_verified: 2400,
          checksum_matched: true,
          duration_seconds: 1.42,
          completed_at: "2026-11-28T02:15:00Z",
        },
      ],
      total: 1,
      passed_count: 1,
      failed_count: 0,
      pass_rate_percent: 100.0,
    });
    backupService.listBackups.mockResolvedValue({
      items: [{ backup_id: 10, backup_name: "sp_apparel_full", status: "VERIFIED" }],
    });

    render(
      <MemoryRouter>
        <RecoveryTest />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/100\.0%/i)).toBeInTheDocument();
      expect(screen.getByText(/MATCHED/i)).toBeInTheDocument();
    });
  });

  it("renders SystemSettings with S.P. Apparel corporate branding", async () => {
    adminService.getSystemSettings.mockResolvedValue({
      app_name: "CloudDB Sentinel — S.P. Apparel Inventory",
      app_version: "1.0.0",
      environment: "production",
      branding: {
        organization_name: "S.P. Apparels Ltd.",
        tagline: "Dressing the Future",
        domain: "Fabric & Accessories Inventory",
        website: "https://www.s-p-apparels.com",
      },
      backup_schedule_cron: "0 2 * * *",
      backup_retention_days: 14,
      audit_retention_days: 365,
      recovery_test_database: "clouddb_sentinel_recovery_test",
      maintenance_mode: false,
      enforce_rbac: true,
      audit_triggers_enabled: true,
      rpo_target_minutes: 15,
      rto_target_minutes: 30,
      updated_at: "2026-11-28T09:00:00Z",
    });

    render(
      <MemoryRouter>
        <SystemSettings />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/Dressing the Future/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/Fabric & Accessories Inventory/i)).toBeInTheDocument();
    });
  });
});
