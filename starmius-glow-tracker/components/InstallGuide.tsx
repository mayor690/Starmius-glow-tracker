"use client";
import { useEffect, useState } from "react";
import { useInstall, type Platform } from "@/lib/pwa";
import { Icon, Sheet, useToast, type IconName } from "@/components/ui";

const DISMISS_KEY = "glow-install-dismissed";

type Step = { icon: IconName; title: string; body: string };
const IOS_STEPS: Step[] = [
  { icon: "phone", title: "Open in Safari", body: "Install works best from Safari. In another browser, open the share menu and choose Open in Safari." },
  { icon: "share", title: "Tap the Share button", body: "It's the square with an arrow, in the bottom bar on iPhone and at the top on iPad." },
  { icon: "addSquare", title: "Choose Add to Home Screen", body: "Scroll down the share sheet until you see it." },
  { icon: "check", title: "Tap Add", body: "Glow now sits on your home screen with its own icon and opens full screen." },
];
const ANDROID_STEPS: Step[] = [
  { icon: "dots", title: "Open the browser menu", body: "In Chrome, tap the three dots at the top right. On Samsung Internet, tap the menu at the bottom." },
  { icon: "download", title: "Tap Install app", body: "Some browsers say Add to Home screen. Both do the same thing." },
  { icon: "check", title: "Confirm", body: "Glow appears in your app drawer and on your home screen, and opens without the browser bars." },
];

/** Step-by-step Add to Home Screen guide, with the native install prompt on Android when the browser offers it. */
export function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { platform, standalone, canPrompt, prompt } = useInstall();
  const toast = useToast();
  const [tab, setTab] = useState<Exclude<Platform, "desktop">>("ios");
  useEffect(() => { if (open) setTab(platform === "android" ? "android" : "ios"); }, [open, platform]);
  const steps = tab === "ios" ? IOS_STEPS : ANDROID_STEPS;

  return (
    <Sheet open={open} onClose={onClose} title="Add Glow to your home screen">
      {standalone ? (
        <p className="rounded-2xl bg-sage/25 p-4 text-sm text-sage-deep">You're already using the installed app. Nice.</p>
      ) : (<>
        <div className="flex items-center gap-4 rounded-2xl bg-white/80 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" width={56} height={56} className="h-14 w-14 rounded-2xl shadow" />
          <p className="text-sm text-clay text-pretty">One tap from your routine. Opens full screen, loads fast and keeps your streak front and center.</p>
        </div>

        <div className="mt-4 grid grid-cols-2 rounded-full bg-blush/60 p-1 text-sm" role="tablist" aria-label="Device">
          {([["ios", "iPhone / iPad"], ["android", "Android"]] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 rounded-full transition ${tab === id ? "bg-white font-medium shadow" : "text-clay"}`}>{label}</button>))}
        </div>

        {tab === "android" && canPrompt && (
          <button className="btn mt-4 w-full" onClick={async () => { if (await prompt()) { toast("Glow installed", "success"); onClose(); } }}>
            <Icon name="download" className="h-4 w-4" />Install app
          </button>)}

        <ol className="mt-4 space-y-3">{steps.map((s, i) => (
          <li key={s.title} className="rise flex gap-3" style={{ "--i": i } as React.CSSProperties}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-blush/70 text-rose"><Icon name={s.icon} className="h-5 w-5" /></span>
            <div><p className="font-medium leading-5"><span className="tnum text-clay">{i + 1}.</span> {s.title}</p><p className="mt-0.5 text-sm text-clay text-pretty">{s.body}</p></div>
          </li>))}</ol>
        {tab === "android" && <p className="mt-4 text-xs text-clay">On desktop Chrome or Edge, look for the install icon at the right of the address bar.</p>}
      </>)}
    </Sheet>
  );
}

/** Slim dismissible banner on phones that haven't installed the app yet. */
export function InstallBanner() {
  const { ready, platform, standalone, canPrompt, prompt } = useInstall();
  const [dismissed, setDismissed] = useState(true);
  const [open, setOpen] = useState(false);
  useEffect(() => { setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1"); }, []);

  if (!ready || standalone || dismissed || platform === "desktop") return null;
  const dismiss = () => { window.localStorage.setItem(DISMISS_KEY, "1"); setDismissed(true); };

  return (
    <>
      <div className="rise mt-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 p-3 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1"><p className="text-sm font-medium leading-tight">Add Glow to your home screen</p><p className="text-xs text-clay">Open it like an app.</p></div>
        <button className="chip min-h-9 bg-rose px-4 text-white" onClick={() => (canPrompt ? prompt() : setOpen(true))}>{canPrompt ? "Install" : "How"}</button>
        <button className="icon-btn !h-9 !w-9" aria-label="Dismiss" onClick={dismiss}><Icon name="x" className="h-4 w-4" /></button>
      </div>
      <InstallSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Text link for the landing page and footers. Hidden once installed. */
export function InstallLink({ className = "" }: { className?: string }) {
  const { ready, standalone } = useInstall();
  const [open, setOpen] = useState(false);
  if (!ready || standalone) return null;
  return (
    <>
      <button className={`inline-flex min-h-10 items-center gap-2 text-sm text-clay underline ${className}`} onClick={() => setOpen(true)}><Icon name="phone" className="h-4 w-4" />Add to your home screen</button>
      <InstallSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
