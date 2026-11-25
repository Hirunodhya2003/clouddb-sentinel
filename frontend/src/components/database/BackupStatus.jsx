// Owner: Member 10
import React from "react";

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export default function BackupStatus({ total = 0, totalStorageBytes = 0, latestBackup = null }) {
  const verifiedBadge =
    latestBackup?.status === "VERIFIED"
      ? "m10-badge m10-badge-success"
      : latestBackup?.status === "COMPLETED"
      ? "m10-badge m10-badge-info"
      : "m10-badge m10-badge-warn";

  return (
    <section className="m10-kpi-grid" aria-label="Backup status summary">
      <div className="m10-kpi-card">
        <span className="m10-kpi-label">Total Backups</span>
        <span className="m10-kpi-value">{total}</span>
        <span className="m10-kpi-sub">Compressed MySQL snapshots</span>
      </div>

      <div className="m10-kpi-card">
        <span className="m10-kpi-label">Archive Storage</span>
        <span className="m10-kpi-value">{formatBytes(totalStorageBytes)}</span>
        <span className="m10-kpi-sub">Gzip + SHA-256 verified</span>
      </div>

      <div className="m10-kpi-card">
        <span className="m10-kpi-label">Latest Backup Status</span>
        <div>
          <span className={verifiedBadge}>{latestBackup?.status || "NO BACKUPS"}</span>
        </div>
        <span className="m10-kpi-sub">
          {latestBackup?.started_at
            ? new Date(latestBackup.started_at).toLocaleString()
            : "Run first backup to protect inventory data"}
        </span>
      </div>
    </section>
  );
}
