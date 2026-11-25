// Owner: Member 10
import React from "react";
import { Link } from "react-router-dom";

function actionBadgeClass(action) {
  switch ((action || "").toUpperCase()) {
    case "INSERT":
    case "BACKUP":
      return "m10-badge m10-badge-success";
    case "UPDATE":
    case "CONFIG_CHANGE":
    case "RESTORE":
      return "m10-badge m10-badge-info";
    case "DELETE":
      return "m10-badge m10-badge-danger";
    default:
      return "m10-badge m10-badge-neutral";
  }
}

export default function AuditLogTable({ logs = [], loading = false }) {
  if (loading) {
    return <div className="card">Loading S.P. Apparel audit trail...</div>;
  }

  if (!logs.length) {
    return (
      <div className="card">
        <p className="card-sub">No audit log events match the selected filters.</p>
      </div>
    );
  }

  return (
    <div className="card m10-table-wrap">
      <table className="m10-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Timestamp</th>
            <th>Action</th>
            <th>Table</th>
            <th>Record</th>
            <th>Actor</th>
            <th>Summary</th>
            <th>Inspect</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.audit_id}>
              <td>#{log.audit_id}</td>
              <td>{log.created_at ? new Date(log.created_at).toLocaleString() : "-"}</td>
              <td>
                <span className={actionBadgeClass(log.action_type)}>{log.action_type}</span>
              </td>
              <td><code>{log.table_name}</code></td>
              <td><code>{log.record_id}</code></td>
              <td>{log.db_user || (log.changed_by ? `User #${log.changed_by}` : "system")}</td>
              <td>{log.summary || "-"}</td>
              <td>
                <Link className="btn-secondary" to={`/audit-logs/${log.audit_id}`}>
                  Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
