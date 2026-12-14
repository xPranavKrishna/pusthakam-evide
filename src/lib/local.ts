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

// Large text is OFF by default. Tick the box to turn it on (kept on this device).
export const useLargeText = () => useRaw("textLarge", "0") === "1";
export const setLargeText = (on: boolean) => set("textLarge", on ? "1" : "0");
