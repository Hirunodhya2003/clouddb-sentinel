// Owner: Member 05 / Upgraded to Advanced S.P. Apparel SaaS Detail View by Member 10
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Boxes, Save, Search, ShieldAlert } from "lucide-react";
import inventoryService from "../../services/inventoryService";
import "../../styles/m10-sentinel.css";

export default function InventoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [variantId, setVariantId] = useState(id || "");
  const [inventory, setInventory] = useState(null);
  const [reorderLevel, setReorderLevel] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchVariantStock = useCallback(async (targetId) => {
    if (!targetId) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const result = await inventoryService.getByVariant(targetId);
      setInventory(result);
      setReorderLevel(String(result.reorder_level ?? 0));
    } catch (err) {
      setInventory(null);
      setError(err.message || "Inventory record not found.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      setVariantId(id);
      fetchVariantStock(id);
    }
  }, [id, fetchVariantStock]);

  async function handleSearch(event) {
    event.preventDefault();
    await fetchVariantStock(variantId);
  }

  async function handleUpdateReorder(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const result = await inventoryService.updateReorderLevel(
        inventory.variant_id,
        Number(reorderLevel)
      );
      setInventory(result);
      setMessage("Reorder threshold updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update reorder level.");
    } finally {
      setSaving(false);
    }
  }

  const qty = Number(inventory?.quantity_on_hand || 0);
  const reorder = Math.max(Number(inventory?.reorder_level || 1), 1);
  const ratio = Math.min(100, Math.round((qty / (reorder * 2)) * 100));
  const level = qty <= reorder * 0.5 ? "critical" : qty <= reorder ? "warning" : "healthy";

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>Inventory Stock Control {inventory ? `· Variant #${inventory.variant_id}` : ""}</h1>
          <p>
            S.P. Apparels Ltd. — Inspect live stock levels &amp; configure safety reorder thresholds
          </p>
        </div>
        <button className="btn-secondary" type="button" onClick={() => navigate("/inventory")}>
          <ArrowLeft size={15} /> Back to Stock Levels
        </button>
      </header>

      <form className="card m10-filter-bar" onSubmit={handleSearch}>
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="inv-detail-id">Lookup by Variant ID</label>
          <input
            id="inv-detail-id"
            type="number"
            min="1"
            required
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
            placeholder="Enter variant ID (e.g. 1, 2, 3, 4)"
          />
        </div>
        <button className="btn-primary" type="submit" disabled={loading}>
          <Search size={15} /> {loading ? "Searching..." : "Load Stock Record"}
        </button>
      </form>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      {inventory && (
        <>
          <section className="m10-kpi-grid">
            <div className="m10-kpi-card">
              <span className="m10-kpi-label"><Boxes size={13} /> Quantity on Hand</span>
              <span className="m10-kpi-value">{qty.toLocaleString()}</span>
              <span className="m10-kpi-sub">Inventory Record #{inventory.inventory_id}</span>
            </div>
            <div className="m10-kpi-card">
              <span className="m10-kpi-label"><ShieldAlert size={13} /> Reorder Threshold</span>
              <span className="m10-kpi-value">{Number(inventory.reorder_level).toLocaleString()}</span>
              <span className="m10-kpi-sub">Automatic low-stock trigger level</span>
            </div>
            <div className="m10-kpi-card">
              <span className="m10-kpi-label">Stock Health</span>
              <div>
                <span
                  className={`m10-badge ${
                    level === "healthy"
                      ? "m10-badge-success"
                      : level === "warning"
                      ? "m10-badge-warn"
                      : "m10-badge-danger"
                  }`}
                >
                  {level === "healthy" ? "In Stock" : level === "warning" ? "Low Stock" : "Critical"}
                </span>
              </div>
              <div className="sp-stock-bar-track" style={{ width: "100%", marginTop: 8 }}>
                <div className={`sp-stock-bar-fill ${level}`} style={{ width: `${ratio}%` }} />
              </div>
            </div>
          </section>

          <form className="card" onSubmit={handleUpdateReorder} style={{ maxWidth: 520, display: "grid", gap: 14 }}>
            <h2 style={{ margin: 0 }}>Update Reorder Level</h2>
            <div className="field">
              <label className="field-label" htmlFor="reorder-input">Minimum Safety Stock Level</label>
              <input
                id="reorder-input"
                type="number"
                min="0"
                required
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
              />
            </div>
            <div>
              <button className="btn-primary" type="submit" disabled={saving}>
                <Save size={15} /> {saving ? "Saving..." : "Save Reorder Threshold"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
