"use client";
import { useMemo, useSyncExternalStore } from "react";

const EVT = "local-change";
const sub = (cb: () => void) => { window.addEventListener(EVT, cb); return () => window.removeEventListener(EVT, cb); };
const get = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} window.dispatchEvent(new Event(EVT)); };

const useRaw = (k: string, d: string) => useSyncExternalStore(sub, () => get(k, d), () => d);

export function useRecent() {
  const raw = useRaw("recentSearches", "[]");
  return useMemo<string[]>(() => { try { return JSON.parse(raw); } catch { return []; } }, [raw]);
}
export function addRecent(q: string) {
  const list = (JSON.parse(get("recentSearches", "[]")) as string[]).filter((x) => x !== q);
  set("recentSearches", JSON.stringify([q, ...list].slice(0, 5)));
}

// Text size: "auto" = big on phones and tablets, normal on laptops. The checkbox overrides it.
export type TextPref = "auto" | "large" | "small";
export const useTextPref = () => useRaw("textPref", "auto") as TextPref;
export const setTextPref = (p: TextPref) => set("textPref", p);

const wideSub = (cb: () => void) => { const m = window.matchMedia("(min-width: 1024px)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const useWide = () => useSyncExternalStore(wideSub, () => window.matchMedia("(min-width: 1024px)").matches, () => false);

// What the page is really showing right now (for the checkbox)
export function useLargeText() {
  const pref = useTextPref();
  const wide = useWide();
  return pref === "large" || (pref === "auto" && !wide);
}
