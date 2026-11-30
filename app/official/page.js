"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import ComplaintCard from "@/components/ComplaintCard";
import { CATEGORIES, STATUS_COLORS } from "@/lib/constants";

const FILTERS = ["All", "Reported", "Seen", "In Progress", "Resolved", "Rejected"];

export default function OfficialPage() {
  const { user, ready } = useAuth();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("support");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) api("/complaints").then((d) => setList(d.complaints)).catch((e) => setMsg(e.message));
  }, [user]);

  const counts = useMemo(() => {
    const m = {};
    (list || []).forEach((c) => (m[c.status] = (m[c.status] || 0) + 1));
    return m;
  }, [list]);

  const byCat = useMemo(() => {
    const m = {};
    (list || []).forEach((c) => (m[c.category] = (m[c.category] || 0) + 1));
    return m;
  }, [list]);

  async function setStatus(id, status) {
    setMsg("");
    try {
      const d = await api(`/complaints/${id}/status`, { method: "PATCH", body: { status, remark: `Marked ${status} by official` } });
      setList(list.map((c) => (c.id === id ? d.complaint : c)));
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (!ready) return <div className="spinner">Loading...</div>;
  if (!user || (user.role !== "official" && user.role !== "admin"))
    return (
      <div className="card center-card">
        <h1>Officials only</h1>
        <p className="muted">Login with an official account to manage complaints.</p>
        <Link href="/login" className="btn">
          Login
        </Link>
      </div>
    );

  let shown = (list || []).filter((c) => filter === "All" || c.status === filter);
  shown = [...shown].sort((a, b) =>
    sort === "support" ? b.upvoteCount - a.upvoteCount : new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <>
      <h1>Official panel</h1>
      <div className="muted">Review complaints of your area and update their status.</div>

      <div className="grid2 mt8">
        {["Reported", "Seen", "In Progress", "Resolved"].map((s) => (
          <div className="card" key={s}>
            <div className="muted small">{s}</div>
            <div className="big-num" style={{ color: STATUS_COLORS[s] }}>
              {counts[s] || 0}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Complaints by category</h3>
        {CATEGORIES.filter((c) => byCat[c.name]).map((c) => (
          <div key={c.name} className="row between small" style={{ padding: "3px 0" }}>
            <span>
              {c.icon} {c.name}
            </span>
            <b>{byCat[c.name]}</b>
          </div>
        ))}
      </div>

      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f} className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="row small" style={{ marginBottom: 8 }}>
        Sort by:
        <select className="input" style={{ width: "auto", padding: "6px 10px" }} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="support">Most supported (priority)</option>
          <option value="new">Newest</option>
        </select>
      </div>

      {msg && <div className="err">{msg}</div>}
      {!list && <div className="spinner">Loading...</div>}
      {shown.map((c) => (
        <ComplaintCard key={c.id} c={c}>
          <div className="row wrap mt4">
            {c.status !== "Seen" && c.status !== "Resolved" && (
              <button className="btn btn-sm btn-ghost" onClick={() => setStatus(c.id, "Seen")}>
                👁️ Seen
              </button>
            )}
            {c.status !== "In Progress" && c.status !== "Resolved" && (
              <button className="btn btn-sm btn-orange" onClick={() => setStatus(c.id, "In Progress")}>
                🔧 In progress
              </button>
            )}
            {c.status !== "Resolved" && (
              <button className="btn btn-sm btn-green" onClick={() => setStatus(c.id, "Resolved")}>
                ✅ Resolved
              </button>
            )}
            {c.status !== "Rejected" && c.status !== "Resolved" && (
              <button className="btn btn-sm btn-ghost" onClick={() => setStatus(c.id, "Rejected")}>
                Reject
              </button>
            )}
          </div>
        </ComplaintCard>
      ))}
    </>
  );
}
