"use client";
import { useMemo } from "react";
import { daysAgo, streak, today } from "@/lib/backend";
import { badges, consistency, exportCsv, longestStreak, productImpact, SKIN_LABELS } from "@/lib/insights";
import type { Glow } from "@/lib/useGlow";
import { Empty, Icon } from "@/components/ui";
import type { Tab } from "@/components/Today";

export default function Insights({ g, go }: { g: Glow; go: (t: Tab) => void }) {
  const { products, routine, logs, checkins, days } = g;
  const perDay = useMemo(() => { const m = new Map<string, number>(); for (const l of logs) m.set(l.used_on, (m.get(l.used_on) ?? 0) + 1); return m; }, [logs]);
  const impact = useMemo(() => productImpact(products, logs, checkins), [products, logs, checkins]);
  const best = longestStreak(days);
  const trend = useMemo(() => [...checkins].filter((c) => c.checked_on >= daysAgo(29)).sort((a, b) => a.checked_on.localeCompare(b.checked_on)), [checkins]);
  const avg = trend.length ? trend.reduce((a, c) => a + c.score, 0) / trend.length : 0;
  const earned = badges({ best, products: products.length, checkins: checkins.length, logs: logs.length, routineSlots: new Set(routine.map((r) => r.slot)).size });

  if (!products.length) return <Empty title="Insights start here" body="Add products and log a few days. Your patterns show up in this tab." action={<button className="btn" onClick={() => go("shelf")}>Add a product</button>} />;

  const stats = [
    { label: "Current streak", value: streak(days), unit: "days" }, { label: "Best streak", value: best, unit: "days" },
    { label: "Consistency", value: consistency(days), unit: "% of 30d" }, { label: "Avg skin score", value: avg ? avg.toFixed(1) : "-", unit: "/ 5" },
  ];

  // 5-week calendar, Monday first, ending today.
  const start = new Date(); start.setDate(start.getDate() - 34);
  const lead = (start.getDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...Array.from({ length: 35 }, (_, i) => daysAgo(34 - i))] as (string | null)[];
  const maxN = Math.max(1, ...perDay.values());

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl">Insights</h2>
      <section className="grid grid-cols-2 gap-3">{stats.map((s, i) => (
        <div key={s.label} className="card rise !p-4" style={{ "--i": i } as React.CSSProperties}>
          <p className="text-xs text-clay">{s.label}</p><p className="mt-1 font-display text-3xl tnum">{s.value}<span className="ml-1 font-sans text-xs text-clay">{s.unit}</span></p></div>))}</section>

      <section className="card rise" style={{ "--i": 4 } as React.CSSProperties}>
        <h3 className="font-display text-xl">Last 5 weeks</h3>
        <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-[10px] text-clay">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}
          {cells.map((d, i) => { const n = d ? perDay.get(d) ?? 0 : 0; const a = n ? 0.3 + 0.7 * (n / maxN) : 0; return d === null ? <span key={i} /> : (
            <span key={d} title={`${d}: ${n} logged`} className={`day-cell aspect-square rounded-lg ${d === today() ? "ring-2 ring-rose/50 ring-offset-1" : ""}`}
              style={{ background: n ? `rgb(201 123 109 / ${a})` : "rgb(243 217 210 / .5)" }} />); })}</div>
      </section>

      <section className="card rise" style={{ "--i": 5 } as React.CSSProperties}>
        <div className="flex items-baseline justify-between"><h3 className="font-display text-xl">Skin trend</h3><span className="text-xs text-clay">last 30 days</span></div>
        {trend.length < 2 ? <p className="mt-2 text-sm text-clay">Save a skin check-in on the Today tab for two days and your trend line appears here.</p> : <Trend points={trend.map((c) => ({ d: c.checked_on, s: c.score }))} />}
      </section>

      <section className="card rise" style={{ "--i": 6 } as React.CSSProperties}>
        <h3 className="font-display text-xl">What seems to help</h3>
        <p className="text-sm text-clay">Your average skin score on days you used a product vs. days you didn't.</p>
        {!impact.length ? <p className="mt-3 rounded-2xl bg-cream p-3 text-sm text-clay">Needs at least 3 check-ins with and without a product. Keep logging, this unlocks fast.</p> : (
          <ul className="mt-3 space-y-3">{impact.slice(0, 5).map((m) => (
            <li key={m.product.id}>
              <div className="flex items-center justify-between gap-3"><span className="truncate text-sm font-medium">{m.product.name}</span>
                <span className={`chip min-h-0 tnum ${m.delta > 0.15 ? "bg-sage/40 text-sage-deep" : m.delta < -0.15 ? "bg-blush text-rose-deep" : "bg-stone-100 text-clay"}`}>{m.delta > 0 ? "+" : ""}{m.delta.toFixed(1)}</span></div>
              <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-blush/50" aria-hidden="true"><span className="bg-rose" style={{ width: `${(m.withAvg / 5) * 100}%` }} /></div>
              <p className="mt-1 text-xs text-clay tnum">{m.withAvg.toFixed(1)} with ({m.nWith} days) · {m.withoutAvg.toFixed(1)} without ({m.nWithout} days)</p>
            </li>))}</ul>)}
        <p className="mt-3 text-xs text-clay">Correlation, not proof. Many things affect skin.</p>
      </section>

      <section className="card rise" style={{ "--i": 7 } as React.CSSProperties}>
        <h3 className="font-display text-xl">Milestones <span className="text-sm text-clay tnum">{earned.filter((b) => b.earned).length}/{earned.length}</span></h3>
        <ul className="mt-3 grid grid-cols-2 gap-2">{earned.map((b) => (
          <li key={b.id} className={`flex items-center gap-2 rounded-2xl p-3 text-sm ${b.earned ? "bg-sage/25" : "bg-stone-100/70 text-clay"}`}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${b.earned ? "bg-sage-deep text-white" : "bg-white"}`}><Icon name={b.earned ? "check" : "lock"} className="h-4 w-4" /></span>
            <span><span className="block font-medium leading-tight">{b.title}</span><span className="block text-[11px] leading-tight text-clay">{b.hint}</span></span></li>))}</ul>
      </section>

      <button className="btn-ghost w-full" onClick={() => exportCsv(products, logs, checkins)}><Icon name="download" className="h-4 w-4" />Export my data (CSV)</button>
    </div>
  );
}

function Trend({ points }: { points: { d: string; s: number }[] }) {
  const W = 300, H = 90, pad = 10;
  const x = (i: number) => pad + (i / Math.max(1, points.length - 1)) * (W - pad * 2), y = (s: number) => H - pad - ((s - 1) / 4) * (H - pad * 2);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.s).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  return (
    <div className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Skin score trend, latest ${last.s} of 5, ${SKIN_LABELS[last.s]}`}>
        {[1, 3, 5].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="var(--color-blush)" strokeDasharray="3 4" />)}
        <path d={`${line} L${x(points.length - 1)} ${H - pad} L${x(0)} ${H - pad} Z`} fill="var(--color-rose)" opacity=".1" />
        <path d={line} fill="none" stroke="var(--color-rose)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => <circle key={p.d} cx={x(i)} cy={y(p.s)} r={i === points.length - 1 ? 4.5 : 2.5} fill={i === points.length - 1 ? "var(--color-rose)" : "white"} stroke="var(--color-rose)" strokeWidth="1.5"><title>{`${p.d}: ${p.s}`}</title></circle>)}
      </svg>
      <p className="mt-1 text-xs text-clay">Latest: <b className="tnum">{last.s}</b> · {SKIN_LABELS[last.s]}</p>
    </div>
  );
}
