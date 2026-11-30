"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import ComplaintCard from "@/components/ComplaintCard";
import { timeAgo } from "@/lib/util";
import { useAuth } from "@/components/AuthProvider";

const FILTERS = ["All", "Reported", "Seen", "In Progress", "Resolved"];

export default function Home() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState(null);
  const [news, setNews] = useState([]);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/complaints")
      .then((d) => setComplaints(d.complaints))
      .catch((e) => setError(e.message));
    api("/news")
      .then((d) => setNews(d.news))
      .catch(() => {});
  }, []);

  const stats = useMemo(() => {
    const list = complaints || [];
    return {
      total: list.length,
      pending: list.filter((c) => c.status === "Reported" || c.status === "Seen").length,
      progress: list.filter((c) => c.status === "In Progress").length,
      resolved: list.filter((c) => c.status === "Resolved").length,
    };
  }, [complaints]);

  const shown = (complaints || []).filter((c) => filter === "All" || c.status === filter);

  return (
    <>
      <div className="hero">
        <h1>{user ? "Namaste, " + user.name.split(" ")[0] : "Welcome to JanSetu"}</h1>
        <p>Report problems in your area, track them and see how development works are going.</p>
        <div className="stats">
          <div className="stat">
            <b>{stats.total}</b>
            <span>Total</span>
          </div>
          <div className="stat">
            <b>{stats.pending}</b>
            <span>Pending</span>
          </div>
          <div className="stat">
            <b>{stats.progress}</b>
            <span>In progress</span>
          </div>
          <div className="stat">
            <b>{stats.resolved}</b>
            <span>Resolved</span>
          </div>
        </div>
      </div>

      <div className="quick">
        <Link href="/report">
          <span>📸</span>Report
        </Link>
        <Link href="/map">
          <span>🗺️</span>Map
        </Link>
        <Link href="/development">
          <span>🏗️</span>Works
        </Link>
        <Link href="/emergency">
          <span>🚑</span>Emergency
        </Link>
      </div>

      {news.length > 0 && (
        <>
          <div className="row between">
            <h2>Local news</h2>
            <Link href="/news" className="small">
              See all
            </Link>
          </div>
          <div className="chips" style={{ alignItems: "stretch" }}>
            {news.slice(0, 4).map((n) => (
              <Link key={n.id} href="/news" className="card" style={{ flex: "0 0 240px", margin: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  {n.isOfficial && <span title="Official">✅ </span>}
                  {n.title}
                </div>
                <div className="muted small mt4">
                  {n.authorName} · {timeAgo(n.createdAt)}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2>Problems in your area</h2>
      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f} className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {error && <div className="err">{error}</div>}
      {!complaints && !error && <div className="spinner">Loading...</div>}
      {complaints && shown.length === 0 && <div className="card center-text muted">No complaints here yet.</div>}
      {shown.map((c) => (
        <ComplaintCard key={c.id} c={c} />
      ))}
    </>
  );
}
