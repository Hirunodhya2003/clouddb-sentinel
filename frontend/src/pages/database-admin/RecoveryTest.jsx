// Owner: Member 10
import React, { useCallback, useEffect, useState } from "react";
import RecoveryStatus from "../../components/database/RecoveryStatus";
import backupService from "../../services/backupService";
import recoveryService from "../../services/recoveryService";
import "../../styles/m10-sentinel.css";

export default function RecoveryTest() {
  const [testsData, setTestsData] = useState({
    items: [],
    total: 0,
    passed_count: 0,
    failed_count: 0,
    pass_rate_percent: 0,
  });
  const [backups, setBackups] = useState([]);
  const [selectedBackupId, setSelectedBackupId] = useState("");
  const [targetDb, setTargetDb] = useState("clouddb_sentinel_recovery_test");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [testsRes, backupsRes] = await Promise.all([
        recoveryService.listRecoveryTests(),
        backupService.listBackups(),
      ]);
      setTestsData(
        testsRes || { items: [], total: 0, passed_count: 0, failed_count: 0, pass_rate_percent: 0 }
      );
      const bkItems = backupsRes?.items || [];
      setBackups(bkItems);
      if (bkItems.length > 0 && !selectedBackupId) {
        setSelectedBackupId(String(bkItems[0].backup_id));
      }
    } catch (err) {
      setError(err.message || "Failed to load recovery tests.");
    } finally {
      setLoading(false);
    }
  }, [selectedBackupId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleRunTest(e) {
    e.preventDefault();
    if (!selectedBackupId) {
      setError("Please select a backup to validate.");
      return;
    }
    setRunning(true);
    setError("");
    setMessage("");
    try {
      const result = await recoveryService.runRecoveryTest({
        backup_id: Number(selectedBackupId),
        test_database_name: targetDb.trim() || "clouddb_sentinel_recovery_test",
      });
      setMessage(
        `Recovery test #${result.recovery_test_id} completed with status ${result.status} (${result.tables_verified} tables verified).`
      );
      await loadAll();
    } catch (err) {
      setError(err.message || "Recovery test execution failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Disaster Recovery Testing &amp; Results</h1>
          <p>
            S.P. Apparels Ltd. — Isolated test-database restore drills &amp; cryptographic checksum verification
          </p>
        </div>
        <button className="btn-secondary" type="button" onClick={loadAll}>
          Refresh Results
        </button>
      </header>

      <RecoveryStatus
        total={testsData.total}
        passedCount={testsData.passed_count}
        failedCount={testsData.failed_count}
        passRatePercent={testsData.pass_rate_percent}
      />

      <form className="card m10-filter-bar" onSubmit={handleRunTest} aria-label="Execute recovery test">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="recovery-backup-select">Select Backup Archive</label>
          <select
            id="recovery-backup-select"
            value={selectedBackupId}
            onChange={(e) => setSelectedBackupId(e.target.value)}
          >
            {!backups.length && <option value="">No backups available</option>}
            {backups.map((bk) => (
              <option key={bk.backup_id} value={bk.backup_id}>
                #{bk.backup_id} — {bk.backup_name} ({bk.status})
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="recovery-target-db">Isolated Test Database</label>
          <input
            id="recovery-target-db"
            type="text"
            value={targetDb}
            onChange={(e) => setTargetDb(e.target.value)}
          />
        </div>

        <button className="btn-primary" type="submit" disabled={running || !backups.length}>
          {running ? "Running Drill..." : "Run Recovery Test"}
        </button>
      </form>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Recovery Test Results</h2>
        {loading ? (
          <p className="card-sub">Loading recovery test results...</p>
        ) : !testsData.items?.length ? (
          <p className="card-sub">No recovery tests executed yet.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>Test ID</th>
                  <th>Backup ID</th>
                  <th>Target Database</th>
                  <th>Status</th>
                  <th>Tables Verified</th>
                  <th>Rows Verified</th>
                  <th>Checksum</th>
                  <th>Duration (s)</th>
                  <th>Completed At</th>
                </tr>
              </thead>
              <tbody>
                {testsData.items.map((test) => (
                  <tr key={test.recovery_test_id}>
                    <td>#{test.recovery_test_id}</td>
                    <td>#{test.backup_id}</td>
                    <td><code>{test.test_database_name}</code></td>
                    <td>
                      <span
                        className={`m10-badge ${
                          test.status === "PASSED" ? "m10-badge-success" : "m10-badge-danger"
                        }`}
                      >
                        {test.status}
                      </span>
                    </td>
                    <td>{test.tables_verified}</td>
                    <td>{test.rows_verified.toLocaleString()}</td>
                    <td>{test.checksum_matched ? "MATCHED" : "MISMATCH"}</td>
                    <td>{test.duration_seconds}s</td>
                    <td>{test.completed_at ? new Date(test.completed_at).toLocaleString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
