"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api("/auth/login", { method: "POST", body: { email, password } });
      login(d.token, d.user);
      router.push(d.user.role === "citizen" ? "/" : "/official");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h1>Login</h1>
      <p className="muted">Login to report problems and support complaints.</p>
      <form onSubmit={submit}>
        <label className="label">Email</label>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="label">Password</label>
        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <div className="err">{error}</div>}
        <button className="btn btn-block mt8" disabled={busy}>
          {busy ? "Please wait..." : "Login"}
        </button>
      </form>
      <p className="center-text">
        New here? <Link href="/register">Create an account</Link>
      </p>
      <div className="notice">
        Demo accounts (password Demo@123):
        <div className="row wrap mt4">
          <button type="button" className="chip" onClick={() => { setEmail("citizen@jansetu.test"); setPassword("Demo@123"); }}>
            Citizen
          </button>
          <button type="button" className="chip" onClick={() => { setEmail("official@jansetu.test"); setPassword("Demo@123"); }}>
            Official
          </button>
          <button type="button" className="chip" onClick={() => { setEmail("admin@jansetu.test"); setPassword("Demo@123"); }}>
            Admin
          </button>
        </div>
      </div>
    </div>
  );
}
