"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/* ---------- Icons (inline SVG, no dependency) ---------- */
const PATHS = {
  sun: "M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z",
  moon: "M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3",
  pencil: "M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4z",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  x: "M6 6l12 12M18 6L6 18",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z",
  today: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
  shelf: "M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 01-2 2H9a2 2 0 01-2-2V9l1-3z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  chart: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  flame: "M12 3c1 3.5 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .2 1.2.8 2 1.8 2C10.5 8 11 5.5 12 3z",
  alert: "M12 4l9 16H3L12 4zM12 10v4M12 17h.01",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeOff: "M3 3l18 18M10.6 6.1A9.7 9.7 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 3.9M6.6 6.6A17 17 0 002 12s4 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 004.2 4.2",
  lock: "M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z",
  bag: "M6 8h12l1 12H5L6 8zM9 8a3 3 0 016 0",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z",
  wallet: "M4 7h15a1 1 0 011 1v10a1 1 0 01-1 1H5a2 2 0 01-2-2V6a2 2 0 012-2h12M16 13h.01",
  chat: "M4 5h16v11H9l-5 4V5z",
  share: "M12 15V3M8 7l4-4 4 4M5 11v8a2 2 0 002 2h10a2 2 0 002-2v-8",
  addSquare: "M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM12 8v8M8 12h8",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  phone: "M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2",
  leaf: "M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19c3-4 6-7 9-9",
} as const;
export type IconName = keyof typeof PATHS;
export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.8 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ---------- Toasts ---------- */
type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; text: string; kind: ToastKind };
const ToastCtx = createContext<(text: string, kind?: ToastKind) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const n = useRef(0);
  const push = useCallback((text: string, kind: ToastKind = "info") => {
    const id = ++n.current;
    setItems((p) => [...p.slice(-2), { id, text, kind }]);
    setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), kind === "error" ? 5000 : 2600);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 mx-auto flex max-w-md flex-col items-center gap-2 px-5">
        {items.map((t) => (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"}
            className={`toast pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-lg ${t.kind === "error" ? "bg-ink text-white" : "bg-white text-ink"}`}>
            <Icon name={t.kind === "error" ? "alert" : "check"} className={`h-4 w-4 ${t.kind === "error" ? "text-blush" : "text-sage-deep"}`} />{t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Bottom sheet / confirm ---------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input,textarea,button[data-autofocus]")?.focus();
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fade absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div ref={ref} className="sheet relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-cream p-6 pb-8 shadow-2xl sm:rounded-[2rem]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-clay hover:bg-blush/60"><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function ConfirmSheet({ open, title, body, confirmLabel, onConfirm, onClose }: { open: boolean; title: string; body: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="text-clay">{body}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button className="btn-ghost" onClick={onClose}>Keep it</button>
        <button data-autofocus className="btn" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Sheet>
  );
}

/* ---------- Progress ring ---------- */
export function Ring({ value, size = 84, stroke = 8, children }: { value: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${Math.round(value * 100)} percent`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-blush)" strokeWidth={stroke} opacity={0.7} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-rose)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))} className="ring-arc" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/* ---------- Celebration burst (CSS only) ---------- */
export function Burst() {
  const bits = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    a: (i / 22) * 360 + (i % 3) * 7, d: 70 + (i % 5) * 18, c: ["#c97b6d", "#f3d9d2", "#a8b8a0", "#e8b86d"][i % 4], s: 6 + (i % 3) * 3,
  })), []);
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-visible" aria-hidden="true">
      {bits.map((b, i) => (
        <span key={i} className="burst-bit" style={{ "--a": `${b.a}deg`, "--d": `${b.d}px`, width: b.s, height: b.s, background: b.c } as React.CSSProperties} />
      ))}
    </div>
  );
}

/* ---------- Misc ---------- */
export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="card rise text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blush/70 text-rose"><Icon name="spark" className="h-7 w-7" /></div>
      <h3 className="mt-3 font-display text-2xl">{title}</h3>
      <p className="mx-auto mt-1 max-w-[30ch] text-sm text-clay text-pretty">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function Skeleton() {
  return (
    <div className="space-y-4 pt-2" aria-busy="true" aria-label="Loading your glow">
      <div className="skeleton h-24" /><div className="skeleton h-40" /><div className="skeleton h-40" />
    </div>
  );
}
