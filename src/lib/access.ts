"use client";
import { useSyncExternalStore } from "react";

export type Access = { canEdit: boolean; user: { uid: string } | null; loading: boolean };
export const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "off";
const KEY = "editMode";

const read = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};

export function setEditMode(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch {}
  window.dispatchEvent(new Event(KEY));
}

function subscribe(cb: () => void) {
  const url = new URL(window.location.href);
  if (url.searchParams.get("edit") === "1") {
    setEditMode(true);
    url.searchParams.delete("edit");
    window.history.replaceState(window.history.state, "", url);
  }
  window.addEventListener(KEY, cb);
  return () => window.removeEventListener(KEY, cb);
}

// AUTH_MODE=off. Replace the inside of this hook with Firebase Auth in Step 12.
export function useAccess(): Access {
  const on = useSyncExternalStore(subscribe, read, () => false);
  return { canEdit: AUTH_MODE === "off" && on, user: null, loading: false };
}

// Every write in data.ts calls this first. Step 12 adds the real login check here.
export function assertCanWrite() {
  if (!(AUTH_MODE === "off" && read())) throw new Error("Editing is off. Turn on Edit mode first.");
}
