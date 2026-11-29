// Owner: Member 10
import React, { useCallback, useEffect, useState } from "react";
import BackupStatus from "../../components/database/BackupStatus";
import backupService from "../../services/backupService";
import "../../styles/m10-sentinel.css";

function statusClass(status) {
  switch ((status || "").toUpperCase()) {
    case "VERIFIED":
      return "m10-badge m10-badge-success";
    case "COMPLETED":
      return "m10-badge m10-badge-info";
    case "FAILED":
      return "m10-badge m10-badge-danger";
    default:
      return "m10-badge m10-badge-warn";
  }
}

export default function BackupManagement() {
  const [data, setData] = useState({ items: [], total: 0, total_storage_bytes: 0, latest_completed: null });
  const [backupType, setBackupType] = useState("FULL");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [testingId, setTestingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBackups = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await backupService.listBackups();
      setData(res || { items: [], total: 0, total_storage_bytes: 0, latest_completed: null });
    } catch (err) {
      setError(err.message || "Failed to load backup history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  async function handleCreateBackup(e) {
    e.preventDefault();
    setCreating(true);
    setError("");
    setMessage("");
    try {
      const created = await backupService.createBackup({
        backup_type: backupType,
        notes: notes.trim() || undefined,
      });
      setNotes("");
      setMessage(`Backup '${created.backup_name}' created and SHA-256 checksummed.`);
      await loadBackups();
    } catch (err) {
      setError(err.message || "Backup creation failed.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRestoreTest(backupId) {
    setTestingId(backupId);
    setError("");
    setMessage("");
    try {
      const res = await backupService.runRestoreTest(backupId);
      setMessage(
        `Restore validation #${res.recovery_test_id} finished: ${res.status} (${res.tables_verified} tables verified in ${res.duration_seconds}s).`
      );
      await loadBackups();
    } catch (err) {
      setError(err.message || "Restore test failed.");
    } finally {
      setTestingId(null);
    }
  }

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Backup Management &amp; History</h1>
          <p>
            S.P. Apparels Ltd. — On-demand &amp; scheduled MySQL InnoDB snapshots with SHA-256 verification
          </p>
        </div>
        <button className="btn-secondary" type="button" onClick={loadBackups}>
          Refresh History
        </button>
      </header>

      <BackupStatus
        total={data.total}
        totalStorageBytes={data.total_storage_bytes}
        latestBackup={data.latest_completed}
      />

      <form className="card m10-filter-bar" onSubmit={handleCreateBackup} aria-label="Create new backup">
        <div className="field">
          <label className="field-label" htmlFor="backup-type">Backup Type</label>
          <select
            id="backup-type"
            value={backupType}
            onChange={(e) => setBackupType(e.target.value)}
          >
            <option value="FULL">FULL (Schema + Data + Triggers)</option>
            <option value="INCREMENTAL">INCREMENTAL</option>
            <option value="SCHEMA_ONLY">SCHEMA_ONLY</option>
            <option value="PRE_DEPLOYMENT">PRE_DEPLOYMENT</option>
          </select>
        </div>

        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="backup-notes">Operator Notes</label>
          <input
            id="backup-notes"
            type="text"
            placeholder="e.g. Pre-inventory stocktake snapshot for S.P. Apparel warehouse"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <button className="btn-primary" type="submit" disabled={creating}>
          {creating ? "Creating Snapshot..." : "Create Backup Now"}
        </button>
      </form>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Backup History</h2>
        {loading ? (
          <p className="card-sub">Loading backup records...</p>
        ) : !data.items?.length ? (
          <p className="card-sub">No backups recorded yet. Trigger a full backup above.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Backup Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Size (bytes)</th>
                  <th>SHA-256</th>
                  <th>Started At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((bk) => (
                  <tr key={bk.backup_id}>
                    <td>#{bk.backup_id}</td>
                    <td><strong>{bk.backup_name}</strong></td>
                    <td>{bk.backup_type}</td>
                    <td><span className={statusClass(bk.status)}>{bk.status}</span></td>
                    <td>{bk.file_size_bytes.toLocaleString()}</td>
                    <td>
                      <code>{bk.checksum_sha256 ? `${bk.checksum_sha256.slice(0, 12)}…` : "-"}</code>
                    </td>
                    <td>{new Date(bk.started_at).toLocaleString()}</td>
                    <td>
                      <button
                        className="btn-secondary"
                        type="button"
                        disabled={testingId === bk.backup_id}
                        onClick={() => handleRestoreTest(bk.backup_id)}
                      >
                        {testingId === bk.backup_id ? "Validating..." : "Run Restore Test"}
                      </button>
                    </td>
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
