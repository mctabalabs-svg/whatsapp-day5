import React, { useState, useEffect, useCallback } from "react";
import { apiFetch, fmtDate, useDebounce, GlobalStyles } from "../utils";
import StatusBadge, { STATUS_OPTIONS } from "./StatusBadge";
import { LoadingState, EmptyState, ErrorState } from "./TableStates";
 
const PAGE_SIZE = 10;
 
export default function LeadsTable({ onSelectLead, updatedLead }) {
  const [leads, setLeads]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [search, setSearch]   = useState("");
  const [status, setStatus]   = useState("all");
  const [page, setPage]       = useState(1);
 
  const q = useDebounce(search);
 
  useEffect(() => {
    if (!updatedLead) return;
    setLeads((prev) =>
      prev.map((l) => (l.id === updatedLead.id ? { ...l, ...updatedLead } : l))
    );
  }, [updatedLead]);
 
  const fetchLeads = useCallback(() => {
    setLoading(true);
    setError(null);
 
    const params = new URLSearchParams();
    if (q)                params.set("q", q);
    if (status !== "all") params.set("status", status);
    params.set("page",     String(page));
    params.set("per_page", String(PAGE_SIZE));
 
    apiFetch(`/leads?${params}`)
      .then((data) => {
        if (Array.isArray(data)) {
          setLeads(data);
          setTotal(data.length);
        } else {
          setLeads(data.leads ?? []);
          setTotal(data.total ?? 0);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, status, page]);
 
  useEffect(() => { setPage(1); }, [q, status]);
  useEffect(() => { fetchLeads(); }, [fetchLeads]);
 
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
 
  return (
    <>
      <GlobalStyles />
      <div
        style={{
          minHeight: "100vh",
          background: "#080A0F",
          fontFamily: "'Space Grotesk', sans-serif",
          color: "#E2E8F0",
          padding: "32px 40px",
        }}
      >
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 6 }}>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "-.02em",
                background: "linear-gradient(135deg,#6EE7B7,#60A5FA)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Leads
            </h1>
            <span
              style={{
                fontSize: 11,
                color: "#4B5563",
                fontFamily: "'IBM Plex Mono', monospace",
                letterSpacing: ".08em",
                textTransform: "uppercase",
              }}
            >
              {loading ? "…" : `${total} total`}
            </span>
          </div>
          <p style={{ color: "#4B5563", fontSize: 13 }}>
            Incoming WhatsApp inquiries · click a row for details
          </p>
        </div>
 
        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 20,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <span
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#4B5563",
                fontSize: 14,
                pointerEvents: "none",
              }}
            >
              ⌕
            </span>
            <input
              className="search-input"
              type="text"
              placeholder="Search name, phone, email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px 9px 32px",
                background: "#0F1117",
                border: "1px solid #1E2230",
                borderRadius: 8,
                color: "#E2E8F0",
                fontSize: 13,
                fontFamily: "'IBM Plex Mono', monospace",
                transition: "border-color .2s",
              }}
            />
          </div>
          <select
            className="filter-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: "9px 12px",
              background: "#0F1117",
              border: "1px solid #1E2230",
              borderRadius: 8,
              color: "#E2E8F0",
              fontSize: 13,
              fontFamily: "'IBM Plex Mono', monospace",
              cursor: "pointer",
            }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
 
        <div
          style={{
            background: "#0F1117",
            border: "1px solid #1E2230",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1E2230" }}>
                  {["Name", "Phone", "Email", "Inquiry", "Status", "Created"].map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: 10,
                        letterSpacing: ".1em",
                        textTransform: "uppercase",
                        color: "#4B5563",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && <LoadingState />}
                {!loading && error && <ErrorState message={error} />}
                {!loading && !error && leads.length === 0 && <EmptyState />}
                {!loading && !error && leads.map((lead, i) => (
                  <tr
                    key={lead.id}
                    className="row-hover"
                    onClick={() => onSelectLead?.(lead.id)}
                    style={{
                      borderBottom: i < leads.length - 1 ? "1px solid #1E2230" : "none",
                      background: "transparent",
                      transition: "background .15s",
                      animation: "fadeIn .25s ease both",
                      animationDelay: `${i * 30}ms`,
                    }}
                  >
                    <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: 600, color: "#F1F5F9", fontSize: 14 }}>
                        {lead.name ?? "—"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#94A3B8" }}>
                        {lead.phone ?? "—"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#94A3B8" }}>
                        {lead.email ?? "—"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", maxWidth: 220 }}>
                      <span
                        style={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          fontSize: 12,
                          color: "#64748B",
                          lineHeight: 1.5,
                        }}
                      >
                        {lead.inquiry ?? "—"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                      <StatusBadge status={lead.status} />
                    </td>
                    <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#4B5563" }}>
                        {fmtDate(lead.created_at)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
 
          {!loading && !error && leads.length > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
                borderTop: "1px solid #1E2230",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 12,
                color: "#4B5563",
              }}
            >
              <span>Page {page} of {totalPages} · {total} leads</span>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn-page"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  style={{
                    padding: "6px 14px",
                    background: "none",
                    border: "1px solid #1E2230",
                    borderRadius: 6,
                    color: "#6B7280",
                    fontSize: 12,
                    fontFamily: "'IBM Plex Mono', monospace",
                    cursor: page <= 1 ? "not-allowed" : "pointer",
                    opacity: page <= 1 ? 0.4 : 1,
                    transition: "border-color .15s, color .15s",
                  }}
                >
                  ← Prev
                </button>
                <button
                  className="btn-page"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  style={{
                    padding: "6px 14px",
                    background: "none",
                    border: "1px solid #1E2230",
                    borderRadius: 6,
                    color: "#6B7280",
                    fontSize: 12,
                    fontFamily: "'IBM Plex Mono', monospace",
                    cursor: page >= totalPages ? "not-allowed" : "pointer",
                    opacity: page >= totalPages ? 0.4 : 1,
                    transition: "border-color .15s, color .15s",
                  }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}