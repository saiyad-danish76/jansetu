"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { WORK_COLORS } from "@/lib/constants";
import { money, fmtDate } from "@/lib/util";

const FILTERS = ["All", "Planned", "Ongoing", "Completed"];

export default function DevelopmentPage() {
  const [works, setWorks] = useState(null);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/works").then((d) => setWorks(d.works)).catch((e) => setError(e.message));
  }, []);

  const summary = useMemo(() => {
    const l = works || [];
    return {
      total: l.length,
      amount: l.reduce((s, w) => s + (w.amount || 0), 0),
      done: l.filter((w) => w.status === "Completed").length,
      going: l.filter((w) => w.status === "Ongoing").length,
      planned: l.filter((w) => w.status === "Planned").length,
    };
  }, [works]);

  const shown = (works || []).filter((w) => filter === "All" || w.status === filter);

  return (
    <>
      <h1>Development tracker</h1>
      <div className="muted">Patna district · fund and work details</div>
      <div className="notice">Demo data for presentation. Real data can be connected from government sources later.</div>

      <div className="grid2">
        <div className="card">
          <div className="muted small">Total sanctioned</div>
          <div className="big-num">{money(summary.amount)}</div>
        </div>
        <div className="card">
          <div className="muted small">Total works</div>
          <div className="big-num">{summary.total}</div>
        </div>
        <div className="card">
          <div className="muted small">Completed</div>
          <div className="big-num" style={{ color: WORK_COLORS.Completed }}>{summary.done}</div>
        </div>
        <div className="card">
          <div className="muted small">Ongoing / Planned</div>
          <div className="big-num">
            <span style={{ color: WORK_COLORS.Ongoing }}>{summary.going}</span> /{" "}
            <span style={{ color: WORK_COLORS.Planned }}>{summary.planned}</span>
          </div>
        </div>
      </div>

      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f} className={"chip" + (filter === f ? " on" : "")} onClick={() => setFilter(f)}>
            {f === "Completed" ? "Built" : f === "Ongoing" ? "Under construction" : f === "Planned" ? "Planned / pending" : f}
          </button>
        ))}
      </div>

      {error && <div className="err">{error}</div>}
      {!works && !error && <div className="spinner">Loading...</div>}
      {shown.map((w) => (
        <div className="card" key={w.id}>
          <div className="row between">
            <h3 style={{ margin: 0 }}>{w.name}</h3>
            <span className="badge" style={{ background: WORK_COLORS[w.status] + "22", color: WORK_COLORS[w.status] }}>
              {w.status}
            </span>
          </div>
          <div className="muted small">
            {w.type} · {w.place}
          </div>
          <div className="progress">
            <div style={{ width: w.progress + "%", background: WORK_COLORS[w.status] }} />
          </div>
          <div className="muted small">{w.progress}% complete</div>
          <dl className="kv">
            <dt>Fund</dt>
            <dd>{money(w.amount)}</dd>
            <dt>Scheme</dt>
            <dd>{w.scheme}</dd>
            <dt>Contractor</dt>
            <dd>{w.contractor}</dd>
            <dt>Sanctioned on</dt>
            <dd>{fmtDate(w.sanctionDate)}</dd>
            <dt>Work starts</dt>
            <dd>{fmtDate(w.startDate)}</dd>
            <dt>Expected end</dt>
            <dd>{fmtDate(w.expectedEnd)}</dd>
          </dl>
        </div>
      ))}
    </>
  );
}
