// Owner: Member 04 / Production implementation by Member 10
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Plus, RefreshCw, Search, ShoppingBag } from "lucide-react";
import api from "../../services/api";
import "../../styles/m10-sentinel.css";

export default function PurchaseList() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    supplier_id: "",
    invoice_number: `PO-SPA-2026-${Math.floor(100 + Math.random() * 899)}`,
    total_amount: "",
    status: "COMPLETED",
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [poData, supData] = await Promise.all([
        api.get("/purchases"),
        api.get("/suppliers").catch(() => []),
      ]);
      setPurchases(Array.isArray(poData) ? poData : []);
      const sups = Array.isArray(supData) ? supData : supData?.items || [];
      setSuppliers(sups);
      if (sups.length && !form.supplier_id) {
        setForm((prev) => ({ ...prev, supplier_id: String(sups[0].id ?? sups[0].supplier_id) }));
      }
    } catch (err) {
      setError(err.message || "Failed to load purchase orders.");
    } finally {
      setLoading(false);
    }
  }, [form.supplier_id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const created = await api.post("/purchases", {
        supplier_id: Number(form.supplier_id),
        invoice_number: form.invoice_number.trim(),
        total_amount: Number(form.total_amount),
        status: form.status,
        notes: form.notes.trim() || undefined,
      });
      setMessage(`Purchase order ${created.invoice_number} recorded.`);
      setShowCreate(false);
      setForm((prev) => ({
        ...prev,
        invoice_number: `PO-SPA-2026-${Math.floor(100 + Math.random() * 899)}`,
        total_amount: "",
        notes: "",
      }));
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to create purchase order.");
    } finally {
      setSaving(false);
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((po) => {
      if (statusFilter !== "ALL" && String(po.status).toUpperCase() !== statusFilter) return false;
      if (!q) return true;
      return [po.invoice_number, po.supplier_name, po.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [purchases, search, statusFilter]);

  const totalSpend = purchases.reduce((sum, po) => sum + Number(po.total_amount || 0), 0);
  const completedCount = purchases.filter((po) => String(po.status).toUpperCase() === "COMPLETED").length;

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>Procurement &amp; Purchase Orders</h1>
          <p>
            S.P. Apparels Ltd. — Fabric roll procurement, trim orders &amp; supplier invoice tracking
          </p>
        </div>
        <div className="m10-actions">
          <button className="btn-secondary" type="button" onClick={loadData}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            className="btn-primary"
            type="button"
            onClick={() => setShowCreate((v) => !v)}
          >
            <Plus size={15} /> {showCreate ? "Close Form" : "New Purchase Order"}
          </button>
        </div>
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><ShoppingBag size={13} /> Total Purchase Orders</span>
          <span className="m10-kpi-value">{purchases.length}</span>
          <span className="m10-kpi-sub">Active &amp; completed supplier orders</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><CheckCircle2 size={13} /> Total Procurement Spend</span>
          <span className="m10-kpi-value">LKR {totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          <span className="m10-kpi-sub">{completedCount} completed deliveries</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Clock size={13} /> Pending Orders</span>
          <span className="m10-kpi-value">{purchases.length - completedCount}</span>
          <span className="m10-kpi-sub">Awaiting warehouse receiving</span>
        </div>
      </section>

      {showCreate && (
        <form className="card" onSubmit={handleCreate} style={{ display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0 }}>Create Purchase Order</h2>
          <div className="m10-settings-grid">
            <div className="field">
              <label className="field-label" htmlFor="po-sup">Supplier</label>
              <select
                id="po-sup"
                required
                value={form.supplier_id}
                onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
              >
                {suppliers.map((s) => {
                  const id = s.id ?? s.supplier_id;
                  return (
                    <option key={id} value={id}>
                      {s.name || s.supplier_name}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="po-inv">PO Invoice Number</label>
              <input
                id="po-inv"
                required
                value={form.invoice_number}
                onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="po-amt">Total Amount (LKR)</label>
              <input
                id="po-amt"
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="150000.00"
                value={form.total_amount}
                onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="po-status">Status</label>
              <select
                id="po-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="COMPLETED">COMPLETED</option>
                <option value="PENDING">PENDING</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label className="field-label" htmlFor="po-notes">Material Specification Notes</label>
              <input
                id="po-notes"
                placeholder="e.g. 200 rolls of 180 GSM Organic Cotton Interlock (Navy)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <div className="m10-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Recording..." : "Create Purchase Order"}
            </button>
            <button className="btn-secondary" type="button" onClick={() => setShowCreate(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="card m10-filter-bar">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="po-search">
            <Search size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Search Purchase Orders
          </label>
          <input
            id="po-search"
            type="search"
            placeholder="PO number, supplier, fabric notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="m10-actions">
          {["ALL", "COMPLETED", "PENDING"].map((st) => (
            <button
              key={st}
              type="button"
              className={statusFilter === st ? "btn-primary" : "btn-secondary"}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        {loading ? (
          <p className="card-sub">Loading purchase orders...</p>
        ) : !visible.length ? (
          <p className="card-sub">No purchase orders match the selected filter.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>PO Reference</th>
                  <th>Supplier</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Order Date</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((po) => (
                  <tr key={po.purchase_id}>
                    <td><strong><code>{po.invoice_number}</code></strong></td>
                    <td>{po.supplier_name}</td>
                    <td><strong>LKR {Number(po.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></td>
                    <td>
                      <span
                        className={`m10-badge ${
                          String(po.status).toUpperCase() === "COMPLETED"
                            ? "m10-badge-success"
                            : "m10-badge-warn"
                        }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td>{po.notes || "—"}</td>
                    <td>{po.purchase_date ? new Date(po.purchase_date).toLocaleString() : "—"}</td>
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
