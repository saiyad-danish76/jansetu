"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { uploadMedia } from "@/lib/upload";
import { useAuth } from "@/components/AuthProvider";
import StatusBadge from "@/components/StatusBadge";
import { STATUSES, STATUS_COLORS, catIcon } from "@/lib/constants";
import { timeAgo } from "@/lib/util";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className="map-box" style={{ height: 200 }} />,
});

function Media({ list }) {
  if (!list || !list.length) return null;
  return (
    <div className="media-grid">
      {list.map((m, i) => (m.type === "video" ? <video key={i} src={m.url} controls playsInline /> : <img key={i} src={m.url} alt="" />))}
    </div>
  );
}

export default function ComplaintPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [c, setC] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  // official controls
  const [status, setStatus] = useState("In Progress");
  const [remark, setRemark] = useState("");
  const [afterFile, setAfterFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/complaints/" + id)
      .then((d) => {
        setC(d.complaint);
        setStatus(d.complaint.status);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function upvote() {
    setMsg("");
    try {
      const d = await api(`/complaints/${id}/upvote`, { method: "POST" });
      setC({ ...c, upvoteCount: d.upvoteCount, upvoted: d.upvoted });
    } catch (e) {
      setMsg(e.message);
    }
  }

  async function updateStatus() {
    setBusy(true);
    setMsg("");
    try {
      const body = { status, remark };
      if (afterFile) body.afterMedia = [await uploadMedia(afterFile)];
      const d = await api(`/complaints/${id}/status`, { method: "PATCH", body });
      setC(d.complaint);
      setRemark("");
      setAfterFile(null);
      setMsg("Status updated");
    } catch (e) {
      setMsg(e.message);
    }
    setBusy(false);
  }

  if (error) return <div className="err">{error}</div>;
  if (!c) return <div className="spinner">Loading...</div>;

  const isOfficial = user && (user.role === "official" || user.role === "admin");

  return (
    <>
      <div className="card">
        <div className="muted small">
          {catIcon(c.category)} {c.category} · Ticket {c.ticketId}
        </div>
        <h1>{c.title}</h1>
        <div className="row between">
          <StatusBadge status={c.status} />
          <span className="muted small">{timeAgo(c.createdAt)}</span>
        </div>
        <Media list={c.media} />
        {c.description && <p>{c.description}</p>}
        <div className="muted small">
          📍 {c.address || c.panchayat || c.district} · Reported by {c.reporterName}
        </div>
        <div className="row mt8">
          <button className={"btn btn-sm " + (c.upvoted ? "btn-green" : "btn-ghost")} onClick={upvote}>
            👍 {c.upvoted ? "Supported" : "Me too"} · {c.upvoteCount}
          </button>
        </div>
        {msg && <div className="notice">{msg}</div>}
      </div>

      {c.afterMedia && c.afterMedia.length > 0 && (
        <div className="card">
          <h3>✅ After (resolved proof)</h3>
          <Media list={c.afterMedia} />
        </div>
      )}

      <div className="card">
        <h3>Status timeline</h3>
        <ul className="timeline">
          {[...c.statusHistory].reverse().map((h, i) => (
            <li key={i} style={{ "--tl": STATUS_COLORS[h.status] || "#1f3a5f" }}>
              <b>{h.status}</b>
              <div className="small">{h.remark}</div>
              <div className="muted small">{timeAgo(h.at)}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3>Location</h3>
        <MapView
          height={200}
          center={[c.lat, c.lng]}
          zoom={16}
          points={[{ lat: c.lat, lng: c.lng, color: STATUS_COLORS[c.status], title: c.title, sub: c.status }]}
        />
      </div>

      {isOfficial && (
        <div className="card" style={{ border: "2px solid var(--navy)" }}>
          <h3>Official action</h3>
          <label className="label">Change status</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <label className="label">Remark</label>
          <input className="input" value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="e.g. Team sent, work starts tomorrow" />
          <label className="label">After photo (proof of work)</label>
          <input type="file" accept="image/*" onChange={(e) => setAfterFile(e.target.files[0] || null)} />
          <button className="btn btn-block mt8" onClick={updateStatus} disabled={busy}>
            {busy ? "Saving..." : "Update status"}
          </button>
        </div>
      )}

      <Link href="/" className="btn btn-ghost btn-block">
        ← Back to home
      </Link>
    </>
  );
}
