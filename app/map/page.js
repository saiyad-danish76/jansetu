"use client";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import { STATUS_COLORS, WORK_COLORS, CATEGORIES } from "@/lib/constants";
import { money } from "@/lib/util";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className="map-box" style={{ height: 440 }} />,
});

export default function MapPage() {
  const [complaints, setComplaints] = useState([]);
  const [works, setWorks] = useState([]);
  const [showC, setShowC] = useState(true);
  const [showW, setShowW] = useState(true);
  const [cat, setCat] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/complaints").then((d) => setComplaints(d.complaints)).catch((e) => setError(e.message));
    api("/works").then((d) => setWorks(d.works)).catch(() => {});
  }, []);

  const points = useMemo(() => {
    const out = [];
    if (showC)
      complaints
        .filter((c) => cat === "All" || c.category === cat)
        .forEach((c) =>
          out.push({
            lat: c.lat,
            lng: c.lng,
            color: STATUS_COLORS[c.status],
            title: c.title,
            sub: `${c.category} · ${c.status}`,
            href: "/complaints/" + c.id,
          })
        );
    if (showW)
      works.forEach((w) => {
        if (typeof w.lat !== "number") return;
        out.push({
          lat: w.lat,
          lng: w.lng,
          color: WORK_COLORS[w.status],
          shape: "square",
          title: w.name,
          sub: `${w.type} work · ${w.status} · ${money(w.amount)}`,
          href: "/development",
        });
      });
    return out;
  }, [complaints, works, showC, showW, cat]);

  return (
    <>
      <h1>Map</h1>
      <div className="chips">
        <button className={"chip" + (showC ? " on" : "")} onClick={() => setShowC(!showC)}>
          ● Complaints
        </button>
        <button className={"chip" + (showW ? " on" : "")} onClick={() => setShowW(!showW)}>
          ■ Road / development works
        </button>
      </div>
      {showC && (
        <div className="chips">
          {["All", ...CATEGORIES.map((c) => c.name)].map((n) => (
            <button key={n} className={"chip" + (cat === n ? " on" : "")} onClick={() => setCat(n)}>
              {n}
            </button>
          ))}
        </div>
      )}
      {error && <div className="err">{error}</div>}
      <MapView points={points} height={440} />
      <div className="legend">
        <b>Complaints:</b>
        {Object.entries(STATUS_COLORS).map(([k, v]) => (
          <span key={k}>
            <i style={{ background: v }} />
            {k}
          </span>
        ))}
      </div>
      <div className="legend">
        <b>Works:</b>
        {Object.entries(WORK_COLORS).map(([k, v]) => (
          <span key={k}>
            <i className="sqr" style={{ background: v }} />
            {k === "Completed" ? "Built" : k === "Ongoing" ? "Under construction" : "Planned / pending"}
          </span>
        ))}
      </div>
      <div className="muted small">Tap any marker to see details.</div>
    </>
  );
}
