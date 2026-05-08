import { useState, useEffect } from "react";
 
// ✅ Change this to your actual Express API port
const API_BASE = "http://localhost:3000";
 
export async function apiFetch(path, opts = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}
 
export function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
 
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
 
export function Spinner() {
  return (
    <span
      style={{
        display: "inline-block",
        width: 14,
        height: 14,
        border: "2px solid #2A2F40",
        borderTopColor: "#6EE7B7",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
        marginRight: 8,
        verticalAlign: "middle",
      }}
    />
  );
}
 
export function Label({ children }) {
  return (
    <div
      style={{
        fontSize: 10,
        letterSpacing: ".1em",
        textTransform: "uppercase",
        color: "#4B5563",
        fontWeight: 700,
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  );
}
 
export function Field({ label, value, mono }) {
  return (
    <div
      style={{
        background: "#151821",
        border: "1px solid #1E2230",
        borderRadius: 8,
        padding: "10px 12px",
      }}
    >
      <div
        style={{
          fontSize: 10,
          color: "#4B5563",
          textTransform: "uppercase",
          letterSpacing: ".08em",
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          color: "#E2E8F0",
          fontSize: 13,
          wordBreak: "break-all",
          fontFamily: mono ? "'IBM Plex Mono', monospace" : undefined,
        }}
      >
        {value}
      </div>
    </div>
  );
}
 
export function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
      @keyframes spin   { to { transform: rotate(360deg); } }
      @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: #080A0F; }
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: #0F1117; }
      ::-webkit-scrollbar-thumb { background: #1E2230; border-radius: 3px; }
      .row-hover:hover { background: #111420 !important; cursor: pointer; }
      .btn-page:hover:not(:disabled) { border-color: #6EE7B7 !important; color: #6EE7B7 !important; }
      .search-input:focus { border-color: #6EE7B744 !important; outline: none; }
      .filter-select:focus { outline: none; }
    `}</style>
  );
}
