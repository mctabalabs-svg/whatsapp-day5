import React, { useState, useEffect, useCallback, useRef } from "react";
import { apiFetch, fmtDate, Spinner, Label, Field } from "../utils";
import { STATUS_OPTIONS, STATUS_META } from "./StatusBadge";
 
function MessageBubble({ msg }) {
  const isOut = msg.direction === "outbound";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isOut ? "flex-end" : "flex-start",
      }}
    >
      <div
        style={{
          maxWidth: "85%",
          background: isOut ? "rgba(110,231,183,.12)" : "#151821",
          border: `1px solid ${isOut ? "#6EE7B744" : "#1E2230"}`,
          borderRadius: isOut ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
          padding: "9px 13px",
          color: "#CBD5E1",
          fontSize: 13,
          lineHeight: 1.55,
        }}
      >
        {msg.body}
      </div>
      <span style={{ fontSize: 10, color: "#4B5563", marginTop: 4 }}>
        {isOut ? "You · " : ""}
        {fmtDate(msg.created_at)}
      </span>
    </div>
  );
}
 
export default function DetailPanel({ leadId, onClose, onLeadUpdated }) {
  const [lead, setLead]       = useState(null);
  const [msgs, setMsgs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [notes, setNotes]     = useState("");
  const [saving, setSaving]   = useState(false);
 
  const savedNotes = useRef("");
  const panelRef   = useRef(null);
 
  useEffect(() => {
    panelRef.current?.animate(
      [
        { transform: "translateX(100%)", opacity: 0 },
        { transform: "translateX(0)",    opacity: 1 },
      ],
      { duration: 280, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
    );
  }, []);
 
  useEffect(() => {
    if (!leadId) return;
    setLoading(true);
    setError(null);
 
    Promise.all([
      apiFetch(`/leads/${leadId}`),
      apiFetch(`/leads/${leadId}/messages`).catch(() => []),
    ])
      .then(([l, m]) => {
        setLead(l);
        setNotes(l.notes ?? "");
        savedNotes.current = l.notes ?? "";
        setMsgs(Array.isArray(m) ? m : []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [leadId]);
 
  const patchLead = useCallback(
    async (patch) => {
      setSaving(true);
      try {
        const updated = await apiFetch(`/leads/${leadId}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        setLead(updated);
        onLeadUpdated?.(updated);
      } catch (e) {
        alert("Save failed: " + e.message);
      } finally {
        setSaving(false);
      }
    },
    [leadId, onLeadUpdated]
  );
 
  const handleNotesBlur = () => {
    if (notes !== savedNotes.current) {
      savedNotes.current = notes;
      patchLead({ notes });
    }
  };
 
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,.55)",
          zIndex: 40,
          backdropFilter: "blur(2px)",
        }}
      />
      <div
        ref={panelRef}
        style={{
          position: "fixed",
          top: 0, right: 0, bottom: 0,
          width: "min(520px, 100vw)",
          zIndex: 50,
          background: "#0F1117",
          borderLeft: "1px solid #1E2230",
          display: "flex",
          flexDirection: "column",
          fontFamily: "'IBM Plex Mono', monospace",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid #1E2230",
            position: "sticky",
            top: 0,
            background: "#0F1117",
            zIndex: 1,
          }}
        >
          <span
            style={{
              color: "#6EE7B7",
              fontSize: 11,
              letterSpacing: ".1em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Lead Detail
          </span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "1px solid #2A2F40",
              color: "#9CA3AF",
              width: 32, height: 32,
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>
 
        {loading && (
          <div style={{ padding: 40, color: "#6B7280", textAlign: "center", fontSize: 13 }}>
            <Spinner /> Loading...
          </div>
        )}
 
        {error && !loading && (
          <div
            style={{
              margin: 24, padding: 16,
              background: "rgba(248,113,113,.1)",
              border: "1px solid #F87171",
              borderRadius: 8,
              color: "#F87171",
              fontSize: 13,
            }}
          >
            Error: {error}
          </div>
        )}
 
        {lead && !loading && (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
 
            <section>
              <Label>Identity</Label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label="Name"    value={lead.name  ?? "—"} />
                <Field label="Phone"   value={lead.phone ?? "—"} />
                <Field label="Email"   value={lead.email ?? "—"} mono />
                <Field label="Created" value={fmtDate(lead.created_at)} />
              </div>
            </section>
 
            {lead.inquiry && (
              <section>
                <Label>Inquiry</Label>
                <div
                  style={{
                    background: "#151821",
                    border: "1px solid #1E2230",
                    borderRadius: 8,
                    padding: "12px 14px",
                    color: "#CBD5E1",
                    fontSize: 13,
                    lineHeight: 1.6,
                  }}
                >
                  {lead.inquiry}
                </div>
              </section>
            )}
 
            <section>
              <Label>Status</Label>
              <select
                value={lead.status ?? "new"}
                onChange={(e) => patchLead({ status: e.target.value })}
                disabled={saving}
                style={{
                  width: "100%",
                  background: "#151821",
                  border: "1px solid #2A2F40",
                  color: "#E2E8F0",
                  borderRadius: 8,
                  padding: "8px 12px",
                  fontSize: 13,
                  fontFamily: "'IBM Plex Mono', monospace",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                {STATUS_OPTIONS.filter((s) => s !== "all").map((s) => (
                  <option key={s} value={s}>
                    {STATUS_META[s]?.label ?? s}
                  </option>
                ))}
              </select>
            </section>
 
            <section>
              <Label>
                Notes
                {saving && (
                  <span style={{ color: "#6B7280", fontWeight: 400, marginLeft: 6 }}>
                    saving…
                  </span>
                )}
              </Label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleNotesBlur}
                placeholder="Add notes here…"
                rows={4}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  background: "#151821",
                  border: "1px solid #2A2F40",
                  borderRadius: 8,
                  padding: "10px 14px",
                  color: "#CBD5E1",
                  fontSize: 13,
                  lineHeight: 1.6,
                  fontFamily: "'IBM Plex Mono', monospace",
                  resize: "vertical",
                  outline: "none",
                }}
              />
            </section>
 
            <section>
              <Label>Conversation ({msgs.length})</Label>
              {msgs.length === 0 ? (
                <div style={{ color: "#4B5563", fontSize: 13, padding: "12px 0" }}>
                  No messages yet.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {msgs.map((m, i) => (
                    <MessageBubble key={m.id ?? i} msg={m} />
                  ))}
                </div>
              )}
            </section>
 
          </div>
        )}
      </div>
    </>
  );
}