"use client";
import { useEffect } from "react";
import { SHELF_IDS } from "./layout";
import { useStore } from "./store";

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const shelf = p.get("shelf");
  const shelfId = shelf && SHELF_IDS.includes(shelf) ? shelf : null;
  useStore.setState({ shelfId, bookId: shelfId ? p.get("book") : null });
}

function urlFor(shelfId: string | null, bookId?: string) {
  const url = new URL(window.location.href);
  url.searchParams.delete("shelf");
  url.searchParams.delete("book");
  if (shelfId) url.searchParams.set("shelf", shelfId);
  if (shelfId && bookId) url.searchParams.set("book", bookId);
  return url;
}

// One history entry for "zoomed in", so Back always returns to the full shelf.
export function go(shelfId: string | null, bookId?: string) {
  const zoomed = window.history.state?.zoomed;
  if (!shelfId && zoomed) return window.history.back();
  const method = shelfId && !useStore.getState().shelfId ? "pushState" : "replaceState";
  const state = method === "pushState" ? { zoomed: true } : shelfId ? window.history.state : null;
  window.history[method](state, "", urlFor(shelfId, bookId));
  readUrl();
}

export function useUrlSync() {
  useEffect(() => {
    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, []);
}
