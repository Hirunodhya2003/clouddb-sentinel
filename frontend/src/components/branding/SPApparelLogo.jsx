// Owner: Member 10
// Official S.P. Apparels Ltd. Globe Monogram Logo & Brand Lockup ("Dressing The Future")
import React from "react";

export default function SPApparelLogo({ compact = false, light = true, size = 42 }) {
  const strokeColor = light ? "#FFFFFF" : "#2962BA";
  const textColor = light ? "#FFFFFF" : "#1E3A6E";
  const subColor = light ? "#BFDBFE" : "#2962BA";

  return (
    <div
      className="sp-brand-lockup"
      style={{ display: "inline-flex", alignItems: "center", gap: "11px" }}
      aria-label="S.P. Apparels Ltd. — Dressing The Future"
    >
      <svg
        width={compact ? 34 : size}
        height={compact ? 34 : size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        {/* Official S.P. Apparels Globe Wireframe */}
        <circle cx="32" cy="30" r="21" stroke={strokeColor} strokeWidth="2.2" />
        <ellipse cx="32" cy="30" rx="11" ry="21" stroke={strokeColor} strokeWidth="1.6" strokeOpacity="0.85" />
        <line x1="11" y1="30" x2="53" y2="30" stroke={strokeColor} strokeWidth="1.6" strokeOpacity="0.85" />
        <path d="M15 20C21 22.5 43 22.5 49 20" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.8" />
        <path d="M15 40C21 37.5 43 37.5 49 40" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.8" />

        {/* Bold Interlocking SP Monogram */}
        <rect x="29.5" y="13" width="5" height="44" rx="2" fill={strokeColor} />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fill={strokeColor}
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight="900"
          fontSize="28"
          letterSpacing="-1"
          style={{ paintOrder: "stroke", stroke: light ? "#0B1F4B" : "#FFFFFF", strokeWidth: "3.5px" }}
        >
          SP
        </text>
      </svg>

      {!compact && (
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.12 }}>
          <span
            style={{
              color: textColor,
              fontWeight: 800,
              fontSize: "15px",
              fontStyle: "italic",
              letterSpacing: "0.03em",
            }}
          >
            S.P. APPARELS Ltd.
          </span>
          <span
            style={{
              color: subColor,
              fontSize: "11px",
              fontStyle: "italic",
              fontFamily: "Georgia, 'Times New Roman', serif",
              letterSpacing: "0.02em",
            }}
          >
            Dressing The Future
          </span>
        </div>
      )}
    </div>
  );
}
