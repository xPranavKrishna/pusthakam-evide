"use client";
import { useSyncExternalStore } from "react";
import { currentUser, useAuthUser } from "./auth";

export type Access = { canEdit: boolean; user: { uid: string } | null; loading: boolean };
export const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "off"; // "off" = no login, "password" = family password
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

// Edit mode is a safety switch (off by default). With login on, you must also be signed in.
export function useAccess(): Access {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const user = useAuthUser();
  if (AUTH_MODE === "off") return { canEdit: on, user: null, loading: false };
  return { canEdit: !!user && on, user: user ? { uid: user.uid } : null, loading: user === undefined };
}

// Every write in data.ts calls this first (the database rules check again on the server).
export function assertCanWrite() {
  if (!read()) throw new Error("Editing is off. Turn on Edit mode first.");
  if (AUTH_MODE !== "off" && !currentUser()) throw new Error("Please sign in first.");
}
