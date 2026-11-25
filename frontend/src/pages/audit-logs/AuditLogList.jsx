// Owner: Member 10
import React, { useCallback, useEffect, useState } from "react";
import AuditLogFilters from "../../components/audit/AuditLogFilters";
import AuditLogTable from "../../components/audit/AuditLogTable";
import auditService from "../../services/auditService";
import "../../styles/m10-sentinel.css";

const INITIAL_FILTERS = {
  search: "",
  table_name: "",
  action_type: "",
  record_id: "",
};

export default function AuditLogList() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async (activeFilters, targetPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const [listRes, summaryRes] = await Promise.all([
        auditService.getAuditLogs({ ...activeFilters, page: targetPage, page_size: 20 }),
        auditService.getAuditSummary().catch(() => null),
      ]);
      setLogs(listRes?.items || []);
      setTotal(listRes?.total || 0);
      if (summaryRes) setSummary(summaryRes);
    } catch (err) {
      setError(err.message || "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(INITIAL_FILTERS, 1);
  }, [loadData]);

  function handleApply() {
    setPage(1);
    loadData(filters, 1);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
    loadData(INITIAL_FILTERS, 1);
  }

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>Immutable Audit Logs</h1>
          <p>
            S.P. Apparels Ltd. — Real-time database trigger &amp; administrative accountability trail
          </p>
        </div>
        <button className="btn-secondary" type="button" onClick={() => loadData(filters, page)}>
          Refresh Trail
        </button>
      </header>

      {summary && (
        <section className="m10-kpi-grid" aria-label="Audit summary">
          <div className="m10-kpi-card">
            <span className="m10-kpi-label">Total Audit Events</span>
            <span className="m10-kpi-value">{summary.total_events}</span>
            <span className="m10-kpi-sub">Append-only tamper-evident log</span>
          </div>
          <div className="m10-kpi-card">
            <span className="m10-kpi-label">Tables Tracked</span>
            <span className="m10-kpi-value">{Object.keys(summary.by_table || {}).length}</span>
            <span className="m10-kpi-sub">Fabric, inventory, sales &amp; security</span>
          </div>
          <div className="m10-kpi-card">
            <span className="m10-kpi-label">Latest Activity</span>
            <span className="m10-kpi-value" style={{ fontSize: "16px" }}>
              {summary.latest_event_at ? new Date(summary.latest_event_at).toLocaleString() : "N/A"}
            </span>
            <span className="m10-kpi-sub">Synchronized with MySQL triggers</span>
          </div>
        </section>
      )}

      <AuditLogFilters
        filters={filters}
        onChange={setFilters}
        onApply={handleApply}
        onReset={handleReset}
      />

      {error && <div className="alert-error" role="alert">{error}</div>}

      <AuditLogTable logs={logs} loading={loading} />

      <div className="m10-actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <span className="card-sub">
          Showing {logs.length} of {total} audit events (Page {page} of {totalPages})
        </span>
        <div className="m10-actions">
          <button
            className="btn-secondary"
            type="button"
            disabled={page <= 1}
            onClick={() => {
              const prev = page - 1;
              setPage(prev);
              loadData(filters, prev);
            }}
          >
            Previous
          </button>
          <button
            className="btn-secondary"
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              const next = page + 1;
              setPage(next);
              loadData(filters, next);
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
