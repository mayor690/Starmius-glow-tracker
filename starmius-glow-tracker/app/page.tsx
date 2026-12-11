"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend";

// Sign in / sign up with Amplify Auth (email + password).
export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);

  useEffect(() => { backend().auth.getSession().then(({ data }) => data.session && router.replace("/dashboard")); }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    const auth = backend().auth;
    if (mode === "up") {
      const { data, error } = await auth.signUp.email({ email, password, name: email.split("@")[0] });
      if (error) setMsg(error.message);
      else if (data.session) router.replace("/dashboard");
      else setMsg("Check your inbox to verify your email, then sign in.");
    } else {
      const { error } = await auth.signIn.email({ email, password });
      if (error) setMsg(error.message); else router.replace("/dashboard");
    }
    setBusy(false);
  }

  return (
    <div className="pt-10">
      <p className="text-sm uppercase tracking-[0.25em] text-clay">Starmius</p>
      <h1 className="mt-2 font-display text-5xl leading-[1.05]">Glow, <em className="text-rose">one day</em> at a time.</h1>
      <p className="mt-4 text-clay">Keep your shelf, your morning and evening steps, and your streak in one calm place.</p>
      <form onSubmit={submit} className="card mt-8 space-y-3">
        <input className="input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" required minLength={8} placeholder="Password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn w-full" disabled={busy}>{busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}</button>
        {msg && <p className="text-sm text-rose">{msg}</p>}
        <button type="button" className="w-full text-sm text-clay underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}
