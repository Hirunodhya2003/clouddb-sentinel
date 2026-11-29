// Owner: Member 10
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HardDriveDownload, RefreshCcw, ShieldCheck } from "lucide-react";
import adminService from "../../services/adminService";
import backupService from "../../services/backupService";
import "../../styles/m10-sentinel.css";

export default function DatabaseAdmin() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminService.getDatabaseOverview();
      setOverview(data);
    } catch (err) {
      setError(err.message || "Failed to load database admin overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleInstantBackup() {
    setBusyAction("backup");
    setError("");
    setNotice("");
    try {
      const bk = await backupService.createBackup({
        backup_type: "FULL",
        notes: "Instant DBA snapshot from Database Admin Center",
      });
      setNotice(`Instant backup '${bk.backup_name}' completed (${bk.file_size_bytes} bytes, SHA-256 verified).`);
      await loadOverview();
    } catch (err) {
      setError(err.message || "Instant backup failed.");
    } finally {
      setBusyAction("");
    }
  }

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Database Administration Center</h1>
          <p>
            S.P. Apparels Ltd. — MySQL 8.0 InnoDB governance, instant snapshots &amp; DR validation
          </p>
        </div>
        <div className="m10-actions">
          <button
            className="btn-primary"
            type="button"
            disabled={busyAction === "backup"}
            onClick={handleInstantBackup}
          >
            <HardDriveDownload size={15} />
            {busyAction === "backup" ? "Snapshotting..." : "Instant Full Backup"}
          </button>
          <Link className="btn-secondary" to="/database-admin/backups">
            Backup History
          </Link>
          <Link className="btn-secondary" to="/database-admin/recovery-tests">
            <RefreshCcw size={14} /> Recovery Drills
          </Link>
        </div>
      </header>

      {notice && <div className="m10-alert-success" role="status">{notice}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}
      {loading && !overview && <div className="card">Loading database health telemetry...</div>}

      {overview && (
        <>
          <section className="m10-kpi-grid">
            <div className="m10-kpi-card">
              <span className="m10-kpi-label">Database Instance</span>
              <span className="m10-kpi-value" style={{ fontSize: "18px" }}>{overview.database_name}</span>
              <span className="m10-kpi-sub">{overview.engine} · Status: {overview.status}</span>
            </div>
            <div className="m10-kpi-card">
              <span className="m10-kpi-label">Audit Events</span>
              <span className="m10-kpi-value">{overview.total_audit_logs}</span>
              <span className="m10-kpi-sub">Immutable compliance records</span>
            </div>
            <div className="m10-kpi-card">
              <span className="m10-kpi-label">Verified Backups</span>
              <span className="m10-kpi-value">
                {overview.verified_backups} / {overview.total_backups}
              </span>
              <span className="m10-kpi-sub">
                Last backup: {overview.last_backup_at ? new Date(overview.last_backup_at).toLocaleString() : "None"}
              </span>
            </div>
            <div className="m10-kpi-card">
              <span className="m10-kpi-label">Recovery Pass Rate</span>
              <span className="m10-kpi-value">{overview.recovery_pass_rate}%</span>
              <span className="m10-kpi-sub">{overview.total_recovery_tests} isolated restore drills</span>
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: "8px" }}>
              <ShieldCheck size={20} color="#1d5bb8" /> Production Readiness &amp; ADBMS Governance Checks
            </h2>
            <div className="m10-table-wrap">
              <table className="m10-table">
                <thead>
                  <tr>
                    <th>Governance Check</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview.checks || []).map((chk) => (
                    <tr key={chk.name}>
                      <td><strong>{chk.name}</strong></td>
                      <td>
                        <span
                          className={`m10-badge ${
                            chk.status === "PASS" ? "m10-badge-success" : "m10-badge-warn"
                          }`}
                        >
                          {chk.status}
                        </span>
                      </td>
                      <td>{chk.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
