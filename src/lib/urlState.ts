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

// New value on every page load, so a "zoomed" mark left over from before a reload is never trusted
const SESSION = Math.random().toString(36).slice(2);

// One history entry for "zoomed in", so Back returns to the full shelf.
export function go(shelfId: string | null, bookId?: string) {
  const now = useStore.getState();
  // Already zoomed out: do nothing. A double-click sends several zoom-out calls, and each Back would leave the site.
  if (!shelfId && !now.shelfId) return;
  const own = window.history.state?.zoomed === SESSION; // we pushed this entry in this page load
  if (!shelfId && own) {
    useStore.setState({ shelfId: null, bookId: null }); // mark zoomed out now, so a second call returns above
    return window.history.back();
  }
  const method = shelfId && !now.shelfId ? "pushState" : "replaceState";
  const state = method === "pushState" ? { zoomed: SESSION } : shelfId && own ? window.history.state : null;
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
