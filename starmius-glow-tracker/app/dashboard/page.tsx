"use client";
import { useState } from "react";
import { isDemo, resetDemo } from "@/lib/demo";
import { useGlow } from "@/lib/useGlow";
import { Icon, Skeleton, ToastProvider, type IconName } from "@/components/ui";
import Today, { type Tab } from "@/components/Today";
import Shelf from "@/components/Shelf";
import Routine from "@/components/Routine";
import Insights from "@/components/Insights";
import Shop from "@/components/Shop";
import { InstallBanner } from "@/components/InstallGuide";

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "today", label: "Today", icon: "today" }, { id: "shelf", label: "Shelf", icon: "shelf" },
  { id: "routine", label: "Routine", icon: "list" }, { id: "insights", label: "Insights", icon: "chart" },
  { id: "shop", label: "Shop", icon: "bag" },
];

export default function DashboardPage() {
  return <ToastProvider><Dashboard /></ToastProvider>;
}

function Dashboard() {
  const g = useGlow();
  const [tab, setTab] = useState<Tab>("today");
  const demo = isDemo();
  const go = (t: Tab) => { setTab(t); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (!g.ready) return <Skeleton />;

  return (
    <div>
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-clay">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="font-display text-4xl">Your glow</h1>
        </div>
        <button className="btn-ghost !min-h-10 !px-4 !py-2 text-sm" onClick={g.signOut}>{demo ? "Exit demo" : "Sign out"}</button>
      </header>
      {!demo && g.email && <p className="mt-1 truncate text-xs text-clay">Signed in as {g.email}</p>}

      <InstallBanner />

      {demo && (
        <div className="rise mt-4 flex items-start gap-3 rounded-2xl bg-sage/25 p-3 text-sm">
          <Icon name="spark" className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" />
          <p className="flex-1">Demo mode: sample data, saved only in this browser. <button className="underline" onClick={() => { resetDemo(); window.location.reload(); }}>Reset</button> or <button className="underline" onClick={g.signOut}>create a real account</button>.</p>
        </div>
      )}

      {g.loadError && (
        <div role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-blush p-3 text-sm">
          <span>Couldn't load everything: {g.loadError}</span><button className="btn-ghost !min-h-9 !px-3 !py-1.5" onClick={g.load}>Retry</button>
        </div>
      )}

      <div key={tab} className="mt-6">
        {tab === "today" && <Today g={g} go={go} />}
        {tab === "shelf" && <Shelf g={g} />}
        {tab === "routine" && <Routine g={g} go={go} />}
        {tab === "insights" && <Insights g={g} go={go} />}
        {tab === "shop" && <Shop g={g} />}
      </div>

      <nav aria-label="Sections" className="fixed inset-x-0 bottom-3 z-30 mx-auto w-full max-w-md px-4" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <ul className="grid grid-cols-5 rounded-full border border-white/70 bg-white/85 p-1.5 shadow-[0_10px_40px_-10px_rgba(138,90,79,.45)] backdrop-blur-md">
          {TABS.map((t) => (
            <li key={t.id}>
              <button onClick={() => go(t.id)} aria-current={tab === t.id ? "page" : undefined}
                className={`flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] transition ${tab === t.id ? "bg-rose text-white shadow" : "text-clay hover:bg-blush/50"}`}>
                <Icon name={t.icon} className="h-5 w-5" />{t.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
