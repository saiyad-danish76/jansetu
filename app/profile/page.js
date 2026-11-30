"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import ComplaintCard from "@/components/ComplaintCard";

export default function ProfilePage() {
  const { user, ready, logout } = useAuth();
  const [mine, setMine] = useState(null);

  useEffect(() => {
    if (user) api("/complaints/mine").then((d) => setMine(d.complaints)).catch(() => setMine([]));
  }, [user]);

  if (!ready) return <div className="spinner">Loading...</div>;
  if (!user)
    return (
      <div className="card center-card">
        <h1>You are not logged in</h1>
        <p className="muted">Login to report problems and track your complaints.</p>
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

  const isOfficial = user.role === "official" || user.role === "admin";

  return (
    <>
      <div className="card">
        <h1>{user.name}</h1>
        <div className="muted">{user.email}</div>
        <div className="muted small">
          {user.panchayat ? user.panchayat + ", " : ""}
          {user.district}, {user.state} · Role: {user.role}
        </div>
        <div className="row wrap mt8">
          {isOfficial && (
            <Link href="/official" className="btn btn-sm">
              🛠️ Official panel
            </Link>
          )}
          <button className="btn btn-sm btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <h2>My complaints</h2>
      {!mine && <div className="spinner">Loading...</div>}
      {mine && mine.length === 0 && (
        <div className="card center-text muted">
          You have not reported anything yet.
          <div className="mt8">
            <Link href="/report" className="btn btn-orange btn-sm">
              Report a problem
            </Link>
          </div>
        </div>
      )}
      {(mine || []).map((c) => (
        <ComplaintCard key={c.id} c={c} />
      ))}
    </>
  );
}
