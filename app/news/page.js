"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { uploadMedia } from "@/lib/upload";
import { useAuth } from "@/components/AuthProvider";
import { timeAgo } from "@/lib/util";

export default function NewsPage() {
  const { user } = useAuth();
  const [news, setNews] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () =>
    api("/news")
      .then((d) => setNews(d.news))
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  async function post(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const media = file ? [await uploadMedia(file)] : [];
      await api("/news", { method: "POST", body: { title, body, media } });
      setTitle("");
      setBody("");
      setFile(null);
      setOpen(false);
      await load();
    } catch (err) {
      setMsg(err.message);
    }
    setBusy(false);
  }

  async function upvote(id) {
    try {
      const d = await api(`/news/${id}/upvote`, { method: "POST" });
      setNews(news.map((n) => (n.id === id ? { ...n, upvoteCount: d.upvoteCount } : n)));
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <>
      <div className="row between">
        <h1>Local news</h1>
        {user ? (
          <button className="btn btn-sm btn-orange" onClick={() => setOpen(!open)}>
            {open ? "Close" : "+ Post news"}
          </button>
        ) : (
          <Link href="/login" className="btn btn-sm btn-ghost">
            Login to post
          </Link>
        )}
      </div>

      {open && (
        <form className="card" onSubmit={post}>
          <label className="label">Headline</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={140} />
          <label className="label">What happened?</label>
          <textarea className="input" value={body} onChange={(e) => setBody(e.target.value)} />
          <label className="label">Photo (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
          <button className="btn btn-block mt8" disabled={busy}>
            {busy ? "Posting..." : "Post"}
          </button>
        </form>
      )}
      {msg && <div className="err">{msg}</div>}
      {error && <div className="err">{error}</div>}
      {!news && !error && <div className="spinner">Loading...</div>}
      {news && news.length === 0 && <div className="card center-text muted">No news yet. Be the first to post.</div>}

      {(news || []).map((n) => (
        <div className="card" key={n.id}>
          <h3>
            {n.isOfficial && <span title="Posted by an official">✅ </span>}
            {n.title}
          </h3>
          <div className="muted small">
            {n.authorName}
            {n.isOfficial ? " · Verified notice" : ""} · {timeAgo(n.createdAt)}
          </div>
          {n.media && n.media[0] && <img src={n.media[0].url} alt="" style={{ borderRadius: 12, marginTop: 8, width: "100%" }} />}
          {n.body && <p style={{ margin: "8px 0" }}>{n.body}</p>}
          <button className="btn btn-ghost btn-sm" onClick={() => upvote(n.id)}>
            👍 Useful · {n.upvoteCount}
          </button>
        </div>
      ))}
    </>
  );
}
