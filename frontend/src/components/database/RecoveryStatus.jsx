// Owner: Member 10
import React from "react";

export default function RecoveryStatus({
  total = 0,
  passedCount = 0,
  failedCount = 0,
  passRatePercent = 0,
}) {
  const rateBadge =
    passRatePercent >= 90
      ? "m10-badge m10-badge-success"
      : passRatePercent >= 50
      ? "m10-badge m10-badge-warn"
      : "m10-badge m10-badge-danger";

  return (
    <section className="m10-kpi-grid" aria-label="Recovery validation status">
      <div className="m10-kpi-card">
        <span className="m10-kpi-label">Recovery Drills</span>
        <span className="m10-kpi-value">{total}</span>
        <span className="m10-kpi-sub">Isolated restore validations</span>
      </div>

      <div className="m10-kpi-card">
        <span className="m10-kpi-label">Passed / Failed</span>
        <span className="m10-kpi-value">
          {passedCount} / {failedCount}
        </span>
        <span className="m10-kpi-sub">Checksum &amp; table integrity verified</span>
      </div>

      <div className="m10-kpi-card">
        <span className="m10-kpi-label">DR Pass Rate</span>
        <div>
          <span className={rateBadge}>{passRatePercent.toFixed(1)}%</span>
        </div>
        <span className="m10-kpi-sub">Target SLA: ≥ 99.0%</span>
      </div>
    </section>
  );
}
