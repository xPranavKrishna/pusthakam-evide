"use client";
import { useEffect, useRef } from "react";
import EditGate from "@/components/auth/EditGate";
import { useStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { go } from "@/lib/urlState";

const EMPTY: Book[] = [];
const LANG = { ml: "മലയാളം", en: "English", other: "Other" };

// Books of the open shelf, left to right. Titles are normal HTML, so Malayalam looks right.
export default function ShelfStrip({ shelfId }: { shelfId: string }) {
  const books = useStore((s) => s.shelves[shelfId]?.books) ?? EMPTY;
  const bookId = useStore((s) => s.bookId);
  const ready = useStore((s) => s.ready);
  const box = useRef<HTMLUListElement>(null);

  // keep the selected card in view (sideways only, so the page does not jump)
  useEffect(() => {
    const list = box.current;
    const el = bookId ? list?.querySelector<HTMLElement>(`[data-id="${CSS.escape(bookId)}"]`) : null;
    if (!list || !el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.clientWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }, [bookId, shelfId]);

  // Left/Right move the selection, Esc goes back to all shelves
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") return go(null);
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const i = books.findIndex((b) => b.id === bookId);
      const next = e.key === "ArrowRight" ? Math.min(books.length - 1, i + 1) : Math.max(0, i < 0 ? 0 : i - 1);
      if (books[next]) go(shelfId, books[next].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [books, bookId, shelfId]);

  if (ready && books.length === 0) {
    return (
      <div className="my-4 rounded-card border border-line p-4 text-center">
        <p className="text-muted">No books on this shelf yet.</p>
        <EditGate>
          <button disabled className="mt-3 min-h-14 w-full rounded-card bg-ink px-4 text-bg opacity-50">Add first book (coming in Step 8)</button>
        </EditGate>
      </div>
    );
  }

  return (
    <ul ref={box} aria-label="Books on this shelf, left to right" className="my-3 flex snap-x gap-2 overflow-x-auto pb-2">
      {books.map((b, i) => (
        <li key={b.id} data-id={b.id} className="shrink-0 snap-center">
          <button
            onClick={() => go(shelfId, b.id)}
            aria-pressed={b.id === bookId}
            className={`min-h-28 w-40 rounded-card border p-3 text-left ${b.id === bookId ? "border-accent bg-accent/20" : "border-line"}`}
          >
            <span className="text-sm text-muted">{i + 1}</span>
            <span lang={b.lang} className="block font-medium">{b.title}</span>
            <span lang={b.lang} className="block text-sm text-muted">{b.author}</span>
            <span className="mt-1 inline-block rounded-full border border-line px-2 text-xs">{LANG[b.lang]}</span>
            {b.volume && <span className="ml-1 text-xs text-muted">Vol. {b.volume}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
