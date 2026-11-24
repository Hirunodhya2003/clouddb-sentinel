// Owner: Member 10
// Official S.P. Apparels Ltd. Corporate Logo & Brand Lockup ("Dressing the Future")
import React from "react";

export default function SPApparelLogo({ compact = false, light = true }) {
  const primaryFill = light ? "#FFFFFF" : "#0B1F4B";
  const accentFill = "#2563EB";
  const subColor = light ? "#93C5FD" : "#475569";

  return (
    <div
      className="sp-brand-lockup"
      style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}
      aria-label="S.P. Apparels Ltd. — Fabric & Accessories Inventory"
    >
      <svg
        width={compact ? 32 : 40}
        height={compact ? 32 : 40}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="10" fill={accentFill} />
        <rect x="2" y="2" width="44" height="44" rx="8" stroke="#93C5FD" strokeOpacity="0.45" strokeWidth="1.5" />
        {/* Stylized woven fabric thread arc */}
        <path
          d="M10 34C16 28 32 28 38 34"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Corporate S.P. Monogram */}
        <text
          x="24"
          y="27"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight="800"
          fontSize="16"
          letterSpacing="0.8"
        >
          S.P.
        </text>
      </svg>

      {!compact && (
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
          <span
            style={{
              color: primaryFill,
              fontWeight: 700,
              fontSize: "14px",
              letterSpacing: "0.04em",
            }}
          >
            S.P. APPARELS LTD.
          </span>
          <span
            style={{
              color: subColor,
              fontSize: "10.5px",
              fontWeight: 500,
              letterSpacing: "0.03em",
            }}
          >
            Fabric &amp; Accessories · CloudDB Sentinel
          </span>
        </div>
      )}
    </div>
  );
}
