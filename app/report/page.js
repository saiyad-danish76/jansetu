"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/api";
import { uploadMedia } from "@/lib/upload";
import { CATEGORIES } from "@/lib/constants";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className="map-box" style={{ height: 240 }} />,
});

export default function ReportPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [pos, setPos] = useState(null);
  const [locMsg, setLocMsg] = useState("");
  const [form, setForm] = useState({ title: "", description: "", category: CATEGORIES[0].name, address: "", isAnonymous: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function locate() {
    if (!navigator.geolocation) {
      setLocMsg("Location is not supported. Tap on the map to set it.");
      return;
    }
    setLocMsg("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocMsg("Location captured. Tap on the map to adjust the pin.");
      },
      () => setLocMsg("Could not get GPS. Allow location access, or tap on the map to set the pin."),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  useEffect(() => {
    locate();
  }, []);

  function addFiles(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    setFiles((prev) =>
      [...prev, ...picked.map((f) => ({ file: f, url: URL.createObjectURL(f), video: f.type.startsWith("video/") }))].slice(0, 4)
    );
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Please write a short title for the problem");
    if (!pos) return setError("Please set the location (allow GPS or tap on the map)");
    setBusy(true);
    try {
      const media = [];
      for (const f of files) media.push(await uploadMedia(f.file));
      const d = await api("/complaints", {
        method: "POST",
        body: { ...form, lat: pos.lat, lng: pos.lng, media, district: user.district, panchayat: user.panchayat },
      });
      router.push("/complaints/" + d.complaint.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!ready) return <div className="spinner">Loading...</div>;
  if (!user)
    return (
      <div className="card center-card">
        <h1>Login to report a problem</h1>
        <p className="muted">You need an account so that officials can track your complaint.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link href="/login" className="btn">
            Login
          </Link>
          <Link href="/register" className="btn btn-ghost">
            Sign up
          </Link>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit}>
      <h1>Report a problem</h1>

      <div className="card">
        <b>1. Add photo or video</b>
        <div className="row wrap mt4">
          <label className="btn btn-ghost btn-sm">
            📷 Take photo
            <input type="file" accept="image/*" capture="environment" onChange={addFiles} hidden />
          </label>
          <label className="btn btn-ghost btn-sm">
            🖼️ Gallery / video
            <input type="file" accept="image/*,video/*" multiple onChange={addFiles} hidden />
          </label>
        </div>
        {files.length > 0 && (
          <div className="preview-grid">
            {files.map((f, i) => (
              <div className="pv" key={i}>
                {f.video ? <video src={f.url} muted /> : <img src={f.url} alt="" />}
                <button type="button" onClick={() => setFiles(files.filter((_, k) => k !== i))}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="muted small mt4">Up to 4 files. Photos are compressed automatically.</div>
      </div>

      <div className="card">
        <div className="row between">
          <b>2. Location</b>
          <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>
            📍 Use my location
          </button>
        </div>
        <div className="muted small" style={{ margin: "6px 0" }}>
          {locMsg}
        </div>
        <MapView
          height={240}
          center={pos ? [pos.lat, pos.lng] : undefined}
          zoom={pos ? 16 : 12}
          picked={pos}
          onPick={(lat, lng) => setPos({ lat, lng })}
        />
        <label className="label">Landmark / address (optional)</label>
        <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Near the temple, main crossing..." />
      </div>

      <div className="card">
        <b>3. Details</b>
        <label className="label">Category</label>
        <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {CATEGORIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        <label className="label">Title</label>
        <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Big pothole near the school" maxLength={120} />
        <label className="label">Description</label>
        <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell more about the problem" />
        <label className="row mt8" style={{ fontSize: 14 }}>
          <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })} />
          Hide my name (report anonymously)
        </label>
      </div>

      {error && <div className="err">{error}</div>}
      <button className="btn btn-orange btn-block" disabled={busy}>
        {busy ? "Uploading and submitting..." : "Submit complaint"}
      </button>
    </form>
  );
}
