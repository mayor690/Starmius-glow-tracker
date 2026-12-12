"use client";
import { useCallback, useEffect, useState } from "react";

export type Platform = "ios" | "android" | "desktop";
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// The browser fires beforeinstallprompt once, early. Keep it at module level so any component
// that mounts later can still offer the native install dialog.
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as InstallEvent; notify(); });
  window.addEventListener("appinstalled", () => { deferred = null; notify(); });
}

function detect(): { platform: Platform; standalone: boolean } {
  const ua = navigator.userAgent;
  const ipadOs = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPadOS reports as a Mac
  const platform: Platform = /iPhone|iPad|iPod/.test(ua) || ipadOs ? "ios" : /Android/.test(ua) ? "android" : "desktop";
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return { platform, standalone };
}

/** Install state for the current device: platform, whether it's already installed, and the native prompt when available. */
export function useInstall() {
  const [info, setInfo] = useState<{ platform: Platform; standalone: boolean } | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);

  useEffect(() => {
    setInfo(detect());
    const sync = () => setCanPrompt(deferred !== null);
    sync(); listeners.add(sync);
    return () => { listeners.delete(sync); };
  }, []);

  const prompt = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null; notify();
    return outcome === "accepted";
  }, []);

  return { ready: info !== null, platform: info?.platform ?? "desktop", standalone: info?.standalone ?? false, canPrompt, prompt };
}
