import React from "react";
import { Spinner } from "../utils";
 
export function LoadingState() {
  return (
    <tr>
      <td colSpan={6} style={{ padding: "60px 20px", textAlign: "center", color: "#4B5563" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <Spinner />
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13 }}>
            Loading...
          </span>
        </div>
      </td>
    </tr>
  );
}
 
export function EmptyState() {
  return (
    <tr>
      <td colSpan={6} style={{ padding: "80px 20px", textAlign: "center" }}>
        <div
          style={{
            color: "#4B5563",
            fontSize: 13,
            fontFamily: "'IBM Plex Mono', monospace",
            lineHeight: 1.8,
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.4 }}>💬</div>
          No leads yet.
          <br />
          Send a WhatsApp to your test number to get started.
        </div>
      </td>
    </tr>
  );
}
 
export function ErrorState({ message }) {
  return (
    <tr>
      <td colSpan={6} style={{ padding: "60px 20px", textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            background: "rgba(248,113,113,.08)",
            border: "1px solid #F8717144",
            borderRadius: 10,
            padding: "16px 24px",
            color: "#F87171",
            fontSize: 13,
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          ⚠ Error: {message}
        </div>
      </td>
    </tr>
  );
}
