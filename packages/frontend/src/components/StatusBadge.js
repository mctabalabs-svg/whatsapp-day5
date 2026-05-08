import React from "react";
 
export const STATUS_OPTIONS = ["all", "new", "contacted", "qualified", "closed"];
 
export const STATUS_META = {
  new:       { label: "New",       color: "#6EE7B7", bg: "rgba(110,231,183,.15)" },
  contacted: { label: "Contacted", color: "#60A5FA", bg: "rgba(96,165,250,.15)"  },
  qualified: { label: "Qualified", color: "#FBBF24", bg: "rgba(251,191,36,.15)"  },
  closed:    { label: "Closed",    color: "#F87171", bg: "rgba(248,113,113,.15)" },
};
 
export default function StatusBadge({ status }) {
  const m = STATUS_META[status] ?? {
    label: status,
    color: "#9CA3AF",
    bg: "rgba(156,163,175,.15)",
  };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: ".06em",
        textTransform: "uppercase",
        color: m.color,
        background: m.bg,
        border: `1px solid ${m.color}44`,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: m.color,
          flexShrink: 0,
        }}
      />
      {m.label}
    </span>
  );
}