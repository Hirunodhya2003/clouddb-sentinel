// Owner: Member 10 — Modern Ctrl+K Command Palette for S.P. Apparel CloudDB Sentinel
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";

const COMMANDS = [
  { label: "Executive Dashboard", path: "/dashboard", group: "Overview" },
  { label: "Stock Levels (Fabric & Accessories Inventory)", path: "/inventory", group: "Inventory" },
  { label: "Low Stock & Reorder Alerts", path: "/inventory/low-stock", group: "Inventory" },
  { label: "Inventory Stock History", path: "/inventory/history", group: "Inventory" },
  { label: "Fabrics & Accessories Catalog", path: "/products", group: "Inventory" },
  { label: "GSM / Size & Colour Variants", path: "/variants", group: "Inventory" },
  { label: "Material Categories", path: "/categories", group: "Inventory" },
  { label: "Stock Movements Ledger", path: "/stock-movements", group: "Inventory" },
  { label: "Stock Adjustments & Reconciliation", path: "/stock-adjustments", group: "Inventory" },
  { label: "Material & Buyer Returns", path: "/stock-returns", group: "Inventory" },
  { label: "Fabric & Trim Suppliers", path: "/suppliers", group: "Suppliers & Buyers" },
  { label: "Apparel Export Buyers", path: "/buyers", group: "Suppliers & Buyers" },
  { label: "Procurement & Purchase Orders", path: "/purchases", group: "Suppliers & Buyers" },
  { label: "Schema Viewer & ERD", path: "/schema-viewer", group: "Database" },
  { label: "Integrity Check", path: "/integrity-check", group: "Database" },
  { label: "Users Directory", path: "/users", group: "Security" },
  { label: "Roles & Permissions Matrix", path: "/roles", group: "Security" },
  { label: "Immutable Audit Logs", path: "/audit-logs", group: "Auditing & DR" },
  { label: "Database Administration Center", path: "/database-admin", group: "Auditing & DR" },
  { label: "Backup Management & History", path: "/database-admin/backups", group: "Auditing & DR" },
  { label: "Disaster Recovery Testing", path: "/database-admin/recovery-tests", group: "Auditing & DR" },
  { label: "System & Admin Settings", path: "/settings", group: "Auditing & DR" },
];

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}
    >
      <div className="cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <Search size={18} />
          <input
            autoFocus
            type="text"
            placeholder="Jump to module (e.g. Stock Levels, Suppliers, Buyers, Backups, Audit Logs)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && filtered[0]) {
                navigate(filtered[0].path);
                onClose();
              }
            }}
          />
          <button type="button" className="cmd-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <ul className="cmd-list">
          {filtered.map((item) => (
            <li key={item.path}>
              <button
                type="button"
                onClick={() => {
                  navigate(item.path);
                  onClose();
                }}
              >
                <span>{item.label}</span>
                <span className="cmd-group">{item.group}</span>
              </button>
            </li>
          ))}
          {!filtered.length && (
            <li className="cmd-empty">No matching modules found.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
