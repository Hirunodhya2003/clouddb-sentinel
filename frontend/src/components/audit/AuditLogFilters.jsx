// Owner: Member 10
import React from "react";

const TABLE_OPTIONS = [
  "",
  "products",
  "inventory",
  "sales",
  "purchases",
  "users",
  "backup_records",
  "recovery_tests",
  "system_settings",
];

const ACTION_OPTIONS = [
  "",
  "INSERT",
  "UPDATE",
  "DELETE",
  "BACKUP",
  "RESTORE",
  "CONFIG_CHANGE",
  "LOGIN",
  "LOGOUT",
];

export default function AuditLogFilters({ filters, onChange, onReset, onApply }) {
  function handleField(name, value) {
    onChange({ ...filters, [name]: value });
  }

  return (
    <form
      className="card m10-filter-bar"
      onSubmit={(e) => {
        e.preventDefault();
        onApply?.();
      }}
      aria-label="Audit log filters"
    >
      <div className="field">
        <label className="field-label" htmlFor="audit-search">Search</label>
        <input
          id="audit-search"
          type="text"
          placeholder="Summary, record ID, user..."
          value={filters.search || ""}
          onChange={(e) => handleField("search", e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label" htmlFor="audit-table">Table</label>
        <select
          id="audit-table"
          value={filters.table_name || ""}
          onChange={(e) => handleField("table_name", e.target.value)}
        >
          {TABLE_OPTIONS.map((tbl) => (
            <option key={tbl || "all"} value={tbl}>
              {tbl || "All tables"}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="audit-action">Action</label>
        <select
          id="audit-action"
          value={filters.action_type || ""}
          onChange={(e) => handleField("action_type", e.target.value)}
        >
          {ACTION_OPTIONS.map((act) => (
            <option key={act || "all"} value={act}>
              {act || "All actions"}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="audit-record">Record ID</label>
        <input
          id="audit-record"
          type="text"
          placeholder="e.g. 101"
          value={filters.record_id || ""}
          onChange={(e) => handleField("record_id", e.target.value)}
        />
      </div>

      <div className="m10-actions">
        <button className="btn-primary" type="submit">Apply Filters</button>
        <button className="btn-secondary" type="button" onClick={onReset}>Reset</button>
      </div>
    </form>
  );
}
