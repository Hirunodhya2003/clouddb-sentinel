// Owner: Member 03 / Upgraded to Advanced S.P. Apparel SaaS Detail View by Member 10
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Layers, Pencil, Tag, TrendingUp } from "lucide-react";

import { getVariantById } from "../../services/variantService";
import "../../styles/m10-sentinel.css";

const COLOUR_SWATCHES = {
  1: { name: "S.P. Corporate Navy", hex: "#0B1F4B" },
  2: { name: "Optic White", hex: "#F8FAFC" },
  3: { name: "Heather Grey", hex: "#94A3B8" },
};

const SIZE_LABELS = {
  1: "180 GSM",
  2: "220 GSM",
  3: "16 Inch",
};

export default function VariantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [variant, setVariant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVariant() {
      try {
        setLoading(true);
        setError("");
        const data = await getVariantById(id);
        setVariant(data);
      } catch (err) {
        setError(err.message || "Failed to load variant details.");
      } finally {
        setLoading(false);
      }
    }
    loadVariant();
  }, [id]);

  if (loading) {
    return (
      <div className="m10-page sp-animate-in">
        <div className="card">Loading variant #{id} specification...</div>
      </div>
    );
  }

  if (error || !variant) {
    return (
      <div className="m10-page sp-animate-in">
        <div className="alert-error" role="alert">{error || "Variant not found."}</div>
        <div>
          <button className="btn-secondary" type="button" onClick={() => navigate("/variants")}>
            <ArrowLeft size={15} /> Back to Variants
          </button>
        </div>
      </div>
    );
  }

  const cost = Number(variant.cost_price ?? variant.unit_cost ?? 0);
  const sell = Number(variant.selling_price ?? 0);
  const profit = sell - cost;
  const marginPct = sell > 0 ? ((profit / sell) * 100).toFixed(1) : "0.0";
  const colour = COLOUR_SWATCHES[variant.colour_id] || { name: `Colour #${variant.colour_id}`, hex: "#2962BA" };
  const sizeLabel = SIZE_LABELS[variant.size_id] || `Size #${variant.size_id}`;

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span className="m10-badge m10-badge-info">SKU · {variant.sku}</span>
            <span className={`m10-badge ${variant.is_active ? "m10-badge-success" : "m10-badge-neutral"}`}>
              {variant.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <h1>Variant Specification #{variant.variant_id}</h1>
          <p>
            S.P. Apparels Ltd. — Fabric GSM, colourway, pricing &amp; lifecycle telemetry
          </p>
        </div>
        <div className="m10-actions">
          <button className="btn-secondary" type="button" onClick={() => navigate("/variants")}>
            <ArrowLeft size={15} /> Back to Variants
          </button>
          <button
            className="btn-primary"
            type="button"
            onClick={() => navigate(`/variants/${variant.variant_id}/edit`)}
          >
            <Pencil size={15} /> Edit Variant
          </button>
        </div>
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Tag size={13} /> Unit Cost Price</span>
          <span className="m10-kpi-value">LKR {cost.toFixed(2)}</span>
          <span className="m10-kpi-sub">Procurement / mill landed cost</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Layers size={13} /> Export Selling Price</span>
          <span className="m10-kpi-value">LKR {sell.toFixed(2)}</span>
          <span className="m10-kpi-sub">Standard buyer allocation price</span>
        </div>
        <div className="m10-kpi-card" style={{ borderTopColor: "#15803d" }}>
          <span className="m10-kpi-label"><TrendingUp size={13} /> Gross Margin</span>
          <span className="m10-kpi-value" style={{ color: "#15803d" }}>{marginPct}%</span>
          <span className="m10-kpi-sub">LKR {profit.toFixed(2)} margin per unit</span>
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Material &amp; SKU Attributes</h2>
        <dl className="details-grid">
          <div>
            <dt>SKU Code</dt>
            <dd><strong className="mono">{variant.sku}</strong></dd>
          </div>
          <div>
            <dt>Parent Product ID</dt>
            <dd>
              <button
                type="button"
                className="sp-action-btn"
                onClick={() => navigate(`/products/${variant.product_id}`)}
              >
                Product #{variant.product_id}
              </button>
            </dd>
          </div>
          <div>
            <dt>GSM / Size Specification</dt>
            <dd><span className="m10-badge m10-badge-neutral">{sizeLabel} (ID #{variant.size_id})</span></dd>
          </div>
          <div>
            <dt>Colourway Swatch</dt>
            <dd style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: colour.hex,
                  border: "1.5px solid #cbd5e1",
                  display: "inline-block",
                }}
              />
              <strong>{colour.name}</strong> (ID #{variant.colour_id})
            </dd>
          </div>
          <div>
            <dt><Calendar size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} /> Created At</dt>
            <dd>{variant.created_at ? new Date(variant.created_at).toLocaleString() : "—"}</dd>
          </div>
          <div>
            <dt><Calendar size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} /> Last Updated</dt>
            <dd>{variant.updated_at ? new Date(variant.updated_at).toLocaleString() : "—"}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
