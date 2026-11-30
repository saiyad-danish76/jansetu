"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/map", label: "Map", icon: "🗺️" },
  { href: "/report", label: "Report", icon: "➕", center: true },
  { href: "/development", label: "Works", icon: "🏗️" },
  { href: "/news", label: "News", icon: "📰" },
];

export default function Shell({ children }) {
  const path = usePathname();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <>
      <header className="header">
        <Link href="/" className="logo">
          <span className="logo-mark">🌉</span> JanSetu
        </Link>
        <div className="header-right">
          <Link href="/emergency" className="sos">
            SOS
          </Link>
          <Link href="/profile" className="avatar" aria-label="Profile">
            👤
          </Link>
        </div>
      </header>
      <main className="container">{children}</main>
      <nav className="bottom-nav">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} className={"tab" + (active ? " active" : "") + (t.center ? " center" : "")}>
              <span className="tab-icon">{t.icon}</span>
              <span className="tab-label">{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
