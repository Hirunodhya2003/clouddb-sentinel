// Owner: Member 10
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import auditService from "../../services/auditService";
import "../../styles/m10-sentinel.css";

function buildDiffRows(oldVals, newVals) {
  const keys = Array.from(
    new Set([...Object.keys(oldVals || {}), ...Object.keys(newVals || {})])
  ).sort();
  return keys.map((key) => {
    const before = oldVals ? oldVals[key] : undefined;
    const after = newVals ? newVals[key] : undefined;
    const status =
      before === undefined
        ? "ADDED"
        : after === undefined
        ? "REMOVED"
        : JSON.stringify(before) !== JSON.stringify(after)
        ? "MODIFIED"
        : "UNCHANGED";
    return { key, before, after, status };
  });
}

export default function AuditLogDetails() {
  const { id } = useParams();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    auditService
      .getAuditLogById(id)
      .then((data) => {
        if (active) setLog(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load audit log details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className="card">Loading audit event #{id}...</div>;
  if (error) return <div className="alert-error" role="alert">{error}</div>;
  if (!log) return <div className="card">Audit log not found.</div>;

  const diffRows = buildDiffRows(log.old_values, log.new_values);

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Audit Event #{log.audit_id}</h1>
          <p>{log.summary || `${log.action_type} on ${log.table_name} (record ${log.record_id})`}</p>
        </div>
        <Link className="btn-secondary" to="/audit-logs">
          Back to Audit Logs
        </Link>
      </header>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Event Metadata</h2>
        <div className="m10-settings-grid">
          <div><strong>Table:</strong> <code>{log.table_name}</code></div>
          <div><strong>Record ID:</strong> <code>{log.record_id}</code></div>
          <div><strong>Action:</strong> <span className="m10-badge m10-badge-info">{log.action_type}</span></div>
          <div><strong>Database User:</strong> {log.db_user}</div>
          <div><strong>Changed By User ID:</strong> {log.changed_by ?? "System Trigger"}</div>
          <div><strong>Timestamp:</strong> {new Date(log.created_at).toLocaleString()}</div>
          <div><strong>IP Address:</strong> {log.ip_address || "Internal / DB Trigger"}</div>
          <div><strong>User Agent:</strong> {log.user_agent || "N/A"}</div>
        </div>
      </section>

      {diffRows.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Field-Level Change Diff</h2>
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Status</th>
                  <th>Before (OLD)</th>
                  <th>After (NEW)</th>
                </tr>
              </thead>
              <tbody>
                {diffRows.map((row) => (
                  <tr key={row.key}>
                    <td><code>{row.key}</code></td>
                    <td>
                      <span
                        className={`m10-badge ${
                          row.status === "ADDED"
                            ? "m10-badge-success"
                            : row.status === "REMOVED"
                            ? "m10-badge-danger"
                            : row.status === "MODIFIED"
                            ? "m10-badge-warn"
                            : "m10-badge-neutral"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td><code>{row.before === undefined ? "—" : JSON.stringify(row.before)}</code></td>
                    <td><code>{row.after === undefined ? "—" : JSON.stringify(row.after)}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="m10-json-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Raw Previous Payload (OLD)</h3>
          <pre className="m10-json-box">
            {log.old_values ? JSON.stringify(log.old_values, null, 2) : "null (No prior state)"}
          </pre>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Raw Updated Payload (NEW)</h3>
          <pre className="m10-json-box">
            {log.new_values ? JSON.stringify(log.new_values, null, 2) : "null (Record deleted)"}
          </pre>
        </div>
      </section>
    </div>
  );
}
