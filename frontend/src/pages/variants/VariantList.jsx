// Owner: Member 03 / Upgraded to S.P. Apparel Advanced Enterprise UI by Member 10
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";

import { getAllVariants, deleteVariant } from "../../services/variantService";
import "../../styles/m10-sentinel.css";

const COLOUR_SWATCHES = {
  1: { name: "S.P. Navy", hex: "#0B1F4B" },
  2: { name: "Optic White", hex: "#F8FAFC" },
  3: { name: "Heather Grey", hex: "#94A3B8" },
};

const SIZE_LABELS = {
  1: "180 GSM",
  2: "220 GSM",
  3: "16 Inch",
};

export default function VariantList() {
  const navigate = useNavigate();

  const [variants, setVariants] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadVariants() {
    try {
      setLoading(true);
      setError("");
      const data = await getAllVariants();
      setVariants(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load fabric & accessory variants.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVariants();
  }, []);

  async function handleDelete(variantId, sku) {
    if (!window.confirm(`Delete variant ${sku} (#${variantId})?`)) return;
    try {
      await deleteVariant(variantId);
      setNotice(`Variant ${sku} deleted successfully.`);
      await loadVariants();
    } catch (err) {
      setError(err.message || "Failed to delete variant.");
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variants.filter((v) => {
      const isActive = v.is_active !== false;
      if (statusFilter === "ACTIVE" && !isActive) return false;
      if (statusFilter === "INACTIVE" && isActive) return false;
      if (!q) return true;
      return (
        String(v.sku || "").toLowerCase().includes(q) ||
        String(v.variant_id || "").includes(q)
      );
    });
  }, [variants, search, statusFilter]);

  const activeCount = variants.filter((v) => v.is_active !== false).length;
  const avgMargin = variants.length
    ? (
        variants.reduce((acc, v) => {
          const sell = Number(v.selling_price || 0);
          const cost = Number(v.cost_price || v.unit_cost || 0);
          return acc + (sell > 0 ? ((sell - cost) / sell) * 100 : 0);
        }, 0) / variants.length
      ).toFixed(1)
    : "0.0";

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>GSM, Size &amp; Colour Variants</h1>
          <p>
            S.P. Apparels Ltd. — Fabric weight (GSM), colourway swatch &amp; accessory SKU pricing matrix
          </p>
        </div>
        <div className="m10-actions">
          <button className="btn-secondary" type="button" onClick={loadVariants}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            className="btn-primary"
            type="button"
            onClick={() => navigate("/variants/new")}
          >
            <Plus size={15} /> Create New Variant
          </button>
        </div>
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Total SKU Variants</span>
          <span className="m10-kpi-value">{variants.length}</span>
          <span className="m10-kpi-sub">Fabrics, trims &amp; fasteners</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Active Variants</span>
          <span className="m10-kpi-value">{activeCount}</span>
          <span className="m10-kpi-sub">Ready for production allocation</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Average Gross Margin</span>
          <span className="m10-kpi-value">{avgMargin}%</span>
          <span className="m10-kpi-sub">Cost vs export selling price</span>
        </div>
      </section>

      <div className="card m10-filter-bar">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="variant-search">
            <Search size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Search SKU or Variant ID
          </label>
          <input
            id="variant-search"
            type="search"
            placeholder="e.g. SPA-FAB-180-NVY, YKK5..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="m10-actions">
          {["ALL", "ACTIVE", "INACTIVE"].map((st) => (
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

      {notice && <div className="m10-alert-success" role="status">{notice}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        {loading ? (
          <p className="card-sub">Loading S.P. Apparel SKU variants...</p>
        ) : !filtered.length ? (
          <p className="card-sub">No variants match the current filter.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>SKU Code</th>
                  <th>GSM / Size</th>
                  <th>Colourway</th>
                  <th>Cost Price</th>
                  <th>Selling Price</th>
                  <th>Margin</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => {
                  const cost = Number(v.cost_price ?? v.unit_cost ?? 0);
                  const sell = Number(v.selling_price ?? 0);
                  const margin = sell > 0 ? (((sell - cost) / sell) * 100).toFixed(1) : "0.0";
                  const colour = COLOUR_SWATCHES[v.colour_id] || { name: `Colour #${v.colour_id}`, hex: "#2962BA" };
                  const sizeLabel = SIZE_LABELS[v.size_id] || `Size #${v.size_id}`;

                  return (
                    <tr key={v.variant_id}>
                      <td>
                        <strong><code>{v.sku}</code></strong>
                        <div className="card-sub" style={{ fontSize: "11.5px" }}>
                          Variant #{v.variant_id} · Product #{v.product_id}
                        </div>
                      </td>
                      <td><span className="m10-badge m10-badge-neutral">{sizeLabel}</span></td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              background: colour.hex,
                              border: "1px solid #cbd5e1",
                              display: "inline-block",
                            }}
                          />
                          {colour.name}
                        </span>
                      </td>
                      <td>LKR {cost.toFixed(2)}</td>
                      <td><strong>LKR {sell.toFixed(2)}</strong></td>
                      <td>
                        <span className="m10-badge m10-badge-info">{margin}%</span>
                      </td>
                      <td>
                        <span
                          className={`m10-badge ${
                            v.is_active !== false ? "m10-badge-success" : "m10-badge-neutral"
                          }`}
                        >
                          {v.is_active !== false ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="m10-actions">
                          <button
                            type="button"
                            className="sp-action-btn"
                            onClick={() => navigate(`/variants/${v.variant_id}`)}
                          >
                            <Eye size={13} /> View
                          </button>
                          <button
                            type="button"
                            className="sp-action-btn"
                            onClick={() => navigate(`/variants/${v.variant_id}/edit`)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="sp-action-btn danger"
                            onClick={() => handleDelete(v.variant_id, v.sku)}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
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
