"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const ICONS = { ambulance: "🚑", police: "🚓", fire: "🚒", other: "☎️" };

export default function EmergencyPage() {
  const [contacts, setContacts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/emergency?district=Patna")
      .then((d) => setContacts(d.contacts))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h1>Emergency help</h1>
      <div className="muted">Tap a number to call immediately.</div>

      <a href="tel:112" className="card sos-card big mt8" style={{ border: "2px solid var(--red)" }}>
        <div>
          <b style={{ fontSize: 17 }}>🆘 National Emergency</b>
          <div className="muted small">Police, fire and ambulance, all in one number</div>
        </div>
        <span className="num">112</span>
      </a>

      <h2>Quick contacts</h2>
      {error && <div className="err">{error}</div>}
      {!contacts && !error && <div className="spinner">Loading...</div>}
      {(contacts || [])
        .filter((c) => c.phone !== "112")
        .map((c) => (
          <a key={c.id} href={"tel:" + c.phone} className="card sos-card">
            <div>
              <b>
                {ICONS[c.type] || "☎️"} {c.name}
              </b>
              <div className="muted small">{c.note || (c.district === "All" ? "National number" : c.district)}</div>
            </div>
            <span className="num">{c.phone}</span>
          </a>
        ))}
      <div className="notice">Numbers of your nearest hospital, police station and fire station can be added by the admin for each district.</div>
    </>
  );
}
