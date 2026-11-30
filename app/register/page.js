"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", district: "Patna", panchayat: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api("/auth/register", { method: "POST", body: f });
      login(d.token, d.user);
      router.push("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h1>Create account</h1>
      <form onSubmit={submit}>
        <label className="label">Full name</label>
        <input className="input" value={f.name} onChange={set("name")} required />
        <label className="label">Email</label>
        <input className="input" type="email" value={f.email} onChange={set("email")} required />
        <label className="label">Password (min 6 characters)</label>
        <input className="input" type="password" value={f.password} onChange={set("password")} required minLength={6} />
        <label className="label">District</label>
        <input className="input" value={f.district} onChange={set("district")} />
        <label className="label">Panchayat / Ward / Locality</label>
        <input className="input" value={f.panchayat} onChange={set("panchayat")} placeholder="e.g. Boring Road" />
        {error && <div className="err">{error}</div>}
        <button className="btn btn-block mt8" disabled={busy}>
          {busy ? "Please wait..." : "Sign up"}
        </button>
      </form>
      <p className="center-text">
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </div>
  );
}
