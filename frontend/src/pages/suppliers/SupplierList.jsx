// Owner: Member 04 / Production implementation by Member 10
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Mail, Phone, Plus, RefreshCw, Search, Trash2, Truck } from "lucide-react";
import api from "../../services/api";
import "../../styles/m10-sentinel.css";

export default function SupplierList() {
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", contact: "", email: "", phone: "", city: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get("/suppliers");
      setSuppliers(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setError(err.message || "Failed to load suppliers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.post("/suppliers", {
        name: form.name.trim(),
        contact: form.contact.trim() || undefined,
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        city: form.city.trim() || undefined,
      });
      setForm({ name: "", contact: "", email: "", phone: "", city: "" });
      setShowCreate(false);
      setMessage("Fabric / accessory supplier registered successfully.");
      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Could not create supplier.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Remove supplier "${name}"?`)) return;
    try {
      await api.delete(`/suppliers/${id}`);
      setMessage(`Supplier "${name}" removed.`);
      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Could not delete supplier.");
    }
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) =>
      [s.name, s.supplier_name, s.contact, s.email, s.city]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [suppliers, search]);

  const activeCount = suppliers.filter((s) => s.status !== "Inactive" && s.is_active !== false).length;

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>Fabric &amp; Trim Suppliers</h1>
          <p>
            S.P. Apparels Ltd. — Certified spinning mills, zipper manufacturers &amp; trim vendors
          </p>
        </div>
        <div className="m10-actions">
          <button className="btn-secondary" type="button" onClick={loadSuppliers}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            className="btn-primary"
            type="button"
            onClick={() => setShowCreate((v) => !v)}
          >
            <Plus size={15} /> {showCreate ? "Close Form" : "Add Supplier"}
          </button>
        </div>
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Truck size={13} /> Registered Suppliers</span>
          <span className="m10-kpi-value">{suppliers.length}</span>
          <span className="m10-kpi-sub">Fabric mills &amp; accessory vendors</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Building2 size={13} /> Active Partners</span>
          <span className="m10-kpi-value">{activeCount}</span>
          <span className="m10-kpi-sub">Approved for purchase orders</span>
        </div>
      </section>

      {showCreate && (
        <form className="card" onSubmit={handleCreate} style={{ display: "grid", gap: 14 }}>
          <h2 style={{ margin: 0 }}>Register New Supplier</h2>
          <div className="m10-settings-grid">
            <div className="field">
              <label className="field-label" htmlFor="sup-name">Supplier Name</label>
              <input
                id="sup-name"
                required
                placeholder="e.g. Tiruppur Organic Spinning Mills"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="sup-contact">Contact Person</label>
              <input
                id="sup-contact"
                placeholder="e.g. R. Karthik"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="sup-email">Email Address</label>
              <input
                id="sup-email"
                type="email"
                required
                placeholder="orders@mill.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="sup-phone">Phone</label>
              <input
                id="sup-phone"
                placeholder="+94 11 234 5678"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="sup-city">City / Hub</label>
              <input
                id="sup-city"
                placeholder="Colombo / Tiruppur"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>
          <div className="m10-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Supplier"}
            </button>
            <button className="btn-secondary" type="button" onClick={() => setShowCreate(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="card m10-filter-bar">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="sup-search">
            <Search size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Search Suppliers
          </label>
          <input
            id="sup-search"
            type="search"
            placeholder="Name, email, contact or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        {loading ? (
          <p className="card-sub">Loading S.P. Apparel suppliers...</p>
        ) : !visible.length ? (
          <p className="card-sub">No suppliers found. Click Add Supplier to register one.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Contact</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => {
                  const id = s.id ?? s.supplier_id;
                  const name = s.name || s.supplier_name;
                  return (
                    <tr key={id}>
                      <td>
                        <strong>{name}</strong>
                        <div className="card-sub" style={{ fontSize: "12px" }}>
                          <Mail size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />
                          {s.email || "—"}
                        </div>
                      </td>
                      <td>{s.contact || "Procurement Desk"}</td>
                      <td>
                        <Phone size={12} style={{ verticalAlign: "-1px", marginRight: 5 }} />
                        {s.phone || "—"}
                      </td>
                      <td>{s.city || "Export Hub"}</td>
                      <td>
                        <span className="m10-badge m10-badge-success">
                          {s.status || (s.is_active === false ? "Inactive" : "Active")}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="sp-action-btn danger"
                          onClick={() => handleDelete(id, name)}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
