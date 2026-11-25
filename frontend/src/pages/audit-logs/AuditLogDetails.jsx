// Owner: Member 10
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import auditService from "../../services/auditService";
import "../../styles/m10-sentinel.css";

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

      <section className="m10-json-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Previous Values (OLD)</h3>
          <pre className="m10-json-box">
            {log.old_values ? JSON.stringify(log.old_values, null, 2) : "null (No prior state)"}
          </pre>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Updated Values (NEW)</h3>
          <pre className="m10-json-box">
            {log.new_values ? JSON.stringify(log.new_values, null, 2) : "null (Record deleted)"}
          </pre>
        </div>
      </section>
    </div>
  );
}
