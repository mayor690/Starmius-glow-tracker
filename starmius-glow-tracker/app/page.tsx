"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend";
import { enterDemo, isDemo } from "@/lib/demo";
import { Icon, type IconName } from "@/components/ui";
import { StoreCard } from "@/components/Shop";
import { InstallLink } from "@/components/InstallGuide";

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: "list", title: "Routines that stick", body: "Build morning and evening steps from your own shelf and tick them off in one tap." },
  { icon: "flame", title: "Streaks and milestones", body: "A gentle streak, a 5 week calendar and small wins that keep the habit going." },
  { icon: "chart", title: "See what works", body: "A 10 second skin check-in reveals which products go with your best skin days." },
  { icon: "bag", title: "Shop without leaving", body: "Restock expiring products and discover the Starmius skincare collection, paid by card, bank transfer, USDC or USDT." },
  { icon: "lock", title: "Private by design", body: "Your data lives behind row-level security in Postgres. Only you can read it." },
];

// Sign in / sign up with Amplify Auth (email + password), or explore with a local demo.
export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null), [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isDemo()) return void router.replace("/dashboard");
    Promise.resolve().then(() => backend().auth.getSession())
      .then(({ data }) => data.session && router.replace("/dashboard"))
      .catch(() => {}); // no backend configured (e.g. a bare local run): the demo still works
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const auth = backend().auth;
      if (mode === "up") {
        const { data, error } = await auth.signUp.email({ email, password, name: email.split("@")[0] });
        if (error) setMsg({ text: error.message, ok: false });
        else if (data.session) router.replace("/dashboard");
        else setMsg({ text: "Check your inbox to verify your email, then sign in.", ok: true });
      } else {
        const { error } = await auth.signIn.email({ email, password });
        if (error) setMsg({ text: error.message, ok: false }); else router.replace("/dashboard");
      }
    } catch {
      setMsg({ text: "Couldn't reach the server. Check your connection, or try the demo.", ok: false });
    }
    setBusy(false);
  }

  return (
    <div className="pt-6">
      <p className="rise flex items-center gap-2 text-sm uppercase tracking-[0.25em] text-clay"><Icon name="spark" className="float h-4 w-4 text-rose" />Starmius</p>
      <h1 className="rise mt-3 font-display text-5xl leading-[1.05] tracking-[-0.03em]" style={{ "--i": 1 } as React.CSSProperties}>Glow, <em className="text-rose">one day</em> at a time.</h1>
      <p className="rise mt-4 max-w-[34ch] text-clay" style={{ "--i": 2 } as React.CSSProperties}>Your shelf, your morning and evening steps, your skin diary and your streak, in one calm place.</p>

      <div className="rise mt-7 space-y-3" style={{ "--i": 3 } as React.CSSProperties}>
        <button className="btn w-full" onClick={() => { enterDemo(); router.push("/dashboard"); }}><Icon name="spark" className="h-4 w-4" />Try the demo, no account needed</button>
        <p className="text-center text-xs text-clay">Explore with sample data that stays in your browser.</p>
        <div className="text-center"><InstallLink /></div>
      </div>

      <form onSubmit={submit} className="card rise mt-8 space-y-3" style={{ "--i": 4 } as React.CSSProperties}>
        <h2 className="font-display text-2xl">{mode === "in" ? "Welcome back" : "Create your account"}</h2>
        <label className="block"><span className="sr-only">Email</span>
          <input className="input" type="email" required autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="relative block"><span className="sr-only">Password</span>
          <input className="input pr-12" type={show ? "text" : "password"} required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="icon-btn absolute right-1 top-1/2 -translate-y-1/2" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" /></button></label>
        <button className="btn-ghost w-full !bg-ink !text-white hover:!bg-ink/90" disabled={busy}>{busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}</button>
        {msg && <p role="status" className={`rounded-2xl p-3 text-sm ${msg.ok ? "bg-sage/25 text-sage-deep" : "bg-blush text-ink"}`}>{msg.text}</p>}
        <button type="button" className="min-h-10 w-full text-sm text-clay underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>

      <ul className="mt-10 grid gap-3">{FEATURES.map((f, i) => (
        <li key={f.title} className="rise flex gap-4 rounded-3xl bg-white/50 p-4" style={{ "--i": i + 5 } as React.CSSProperties}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blush/70 text-rose"><Icon name={f.icon} /></span>
          <div><h3 className="font-medium">{f.title}</h3><p className="text-sm text-clay text-pretty">{f.body}</p></div>
        </li>))}</ul>

      <div className="rise mt-8"><StoreCard eyebrow="Starmius Skincare" title="Not tracking yet? Start with the products." body="Browse the Starmius collection. Delivery across Nigeria, with every order tracked from payment to your door." cta="Visit the store" source="landing" /></div>

      <footer className="mt-10 text-center text-xs text-clay">Built on AWS Amplify Gen 3 · Skincare guidance here is general, not medical advice.</footer>
    </div>
  );
}
