// Owner: Member 10
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminService from "../../services/adminService";
import "../../styles/m10-sentinel.css";

export default function DatabaseAdmin() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getDatabaseOverview()
      .then(setOverview)
      .catch((err) => setError(err.message || "Failed to load database admin overview."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Database Administration Center</h1>
          <p>
            S.P. Apparels Ltd. — MySQL 8.0 InnoDB governance, backup readiness &amp; DR validation
          </p>
        </div>
        <div className="m10-actions">
          <Link className="btn-secondary" to="/database-admin/backups">
            Backup Management
          </Link>
          <Link className="btn-secondary" to="/database-admin/recovery-tests">
            Recovery Testing
          </Link>
          <Link className="btn-secondary" to="/audit-logs">
            Audit Logs
          </Link>
        </div>
      </header>

      {error && <div className="alert-error" role="alert">{error}</div>}
      {loading && <div className="card">Loading database health telemetry...</div>}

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
            <h2 style={{ marginTop: 0 }}>Production Readiness &amp; ADBMS Checks</h2>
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
