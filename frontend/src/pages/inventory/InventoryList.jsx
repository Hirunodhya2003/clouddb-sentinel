// Owner: Member 05 / Upgraded to S.P. Apparel Advanced Inventory Control Center by Member 10
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Eye, History, RefreshCw, Search } from "lucide-react";
import inventoryService from "../../services/inventoryService";
import "../../styles/m10-sentinel.css";

export default function InventoryList() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterMode, setFilterMode] = useState("ALL");
  const [search, setSearch] = useState("");

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await inventoryService.getAll();
      setInventory(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setError(err.message || "Unable to load inventory stock levels.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const totalUnits = inventory.reduce((sum, i) => sum + Number(i.quantity_on_hand || 0), 0);
  const lowStockCount = inventory.filter(
    (i) => Number(i.quantity_on_hand) <= Number(i.reorder_level)
  ).length;
  const healthyPct = inventory.length
    ? Math.round(((inventory.length - lowStockCount) / inventory.length) * 100)
    : 100;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const isLow = Number(item.quantity_on_hand) <= Number(item.reorder_level);
      if (filterMode === "LOW" && !isLow) return false;
      if (filterMode === "HEALTHY" && isLow) return false;
      if (!q) return true;
      return (
        String(item.sku || "").toLowerCase().includes(q) ||
        String(item.product_name || "").toLowerCase().includes(q) ||
        String(item.variant_id || "").includes(q)
      );
    });
  }, [inventory, filterMode, search]);

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>Fabric &amp; Accessories Stock Levels</h1>
          <p>
            S.P. Apparels Ltd. — Live warehouse quantities, reorder thresholds &amp; replenishment telemetry
          </p>
        </div>
        <div className="m10-actions">
          <Link className="btn-secondary" to="/inventory/low-stock">
            <AlertTriangle size={14} /> Low Stock ({lowStockCount})
          </Link>
          <Link className="btn-secondary" to="/inventory/history">
            <History size={14} /> Stock History
          </Link>
          <button className="btn-primary" type="button" onClick={loadInventory}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Tracked SKUs</span>
          <span className="m10-kpi-value">{inventory.length}</span>
          <span className="m10-kpi-sub">Active fabric rolls &amp; accessories</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Total Units on Hand</span>
          <span className="m10-kpi-value">{totalUnits.toLocaleString()}</span>
          <span className="m10-kpi-sub">Rolls, cones &amp; zipper units</span>
        </div>
        <div className="m10-kpi-card" style={{ borderTopColor: lowStockCount > 0 ? "#dc2626" : "#16a34a" }}>
          <span className="m10-kpi-label">Reorder Alerts</span>
          <span className="m10-kpi-value" style={{ color: lowStockCount > 0 ? "#b91c1c" : "#15803d" }}>
            {lowStockCount}
          </span>
          <span className="m10-kpi-sub">SKUs at or below reorder threshold</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Warehouse Health</span>
          <span className="m10-kpi-value">{healthyPct}%</span>
          <span className="m10-kpi-sub">Stocked above safety minimum</span>
        </div>
      </section>

      <div className="card m10-filter-bar">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="inv-search">
            <Search size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Search SKU, Material or Variant ID
          </label>
          <input
            id="inv-search"
            type="search"
            placeholder="Filter stock records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="m10-actions">
          {[
            { id: "ALL", label: "All Stock" },
            { id: "HEALTHY", label: "Healthy" },
            { id: "LOW", label: `Low Stock (${lowStockCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={filterMode === tab.id ? "btn-primary" : "btn-secondary"}
              onClick={() => setFilterMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="card">
        {loading ? (
          <p className="card-sub">Loading live stock levels...</p>
        ) : !visible.length ? (
          <p className="card-sub">No inventory records match the selected filter.</p>
        ) : (
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>Variant / SKU</th>
                  <th>Quantity on Hand</th>
                  <th>Reorder Level</th>
                  <th>Capacity Health</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => {
                  const qty = Number(item.quantity_on_hand || 0);
                  const reorder = Math.max(Number(item.reorder_level || 1), 1);
                  const ratio = Math.min(100, Math.round((qty / (reorder * 2)) * 100));
                  const level = qty <= reorder * 0.5 ? "critical" : qty <= reorder ? "warning" : "healthy";

                  return (
                    <tr key={item.inventory_id ?? item.variant_id}>
                      <td>
                        <strong>{item.sku || `Variant #${item.variant_id}`}</strong>
                        {item.product_name && (
                          <div className="card-sub" style={{ fontSize: "11.5px" }}>{item.product_name}</div>
                        )}
                      </td>
                      <td><strong>{qty.toLocaleString()}</strong></td>
                      <td>{reorder.toLocaleString()}</td>
                      <td>
                        <div className="sp-stock-bar-track" title={`${ratio}% of target buffer`}>
                          <div className={`sp-stock-bar-fill ${level}`} style={{ width: `${ratio}%` }} />
                        </div>
                      </td>
                      <td>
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
                      </td>
                      <td>
                        {item.last_stock_updated
                          ? new Date(item.last_stock_updated).toLocaleString()
                          : "—"}
                      </td>
                      <td>
                        <Link className="sp-action-btn" to={`/inventory/${item.variant_id}`}>
                          <Eye size={13} /> Details
                        </Link>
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
