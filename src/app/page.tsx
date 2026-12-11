"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { describeLocation } from "@/lib/describe";
import { UNITS } from "@/lib/layout";
import { search } from "@/lib/search";
import EditGate from "@/components/auth/EditGate";
import { AUTH_MODE, setEditMode, useAccess } from "@/lib/access";
import { seedIfEmpty, subscribeShelves } from "@/lib/data";
import { useStore } from "@/lib/store";
import { go, useUrlSync } from "@/lib/urlState";

const Scene = dynamic(() => import("@/components/scene/Scene"), { ssr: false });

const LANGS = [["all", "All"], ["ml", "മലയാളം"], ["en", "English"]] as const;

export default function Home() {
  const { query, lang, items, ready, shelfId: selected, setShelves } = useStore();
  const { canEdit } = useAccess();
  const [error, setError] = useState("");
  useUrlSync();
  useEffect(() => subscribeShelves(setShelves, (e) => setError(e.message)), [setShelves]);
  const results = search(items, query, { lang: lang === "all" ? undefined : lang });

  const sceneRef = useRef<HTMLDivElement>(null);
  const [unitId, shelfNo] = selected?.split("-S") ?? [];
  const title = selected ? `${UNITS.find((u) => u.id === unitId)?.label} · Shelf ${shelfNo}` : "Tap a shelf";

  return (
    <main className="mx-auto max-w-xl p-4">
      {AUTH_MODE === "off" && <p className="border-b border-line text-center text-sm text-muted">No login yet</p>}
      <h1 className="my-4 text-2xl font-semibold">Our Library</h1>
      <div ref={sceneRef} className="h-[55dvh]">
        <Scene selected={selected} onSelect={(id) => go(id)} />
      </div>
      <div className="my-2 flex min-h-12 items-center justify-between">
        <span>{title}</span>
        {selected && <button onClick={() => go(null)} className="min-h-12 rounded-card border border-line px-4">All shelves</button>}
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => useStore.setState({ query: e.target.value })}
        aria-label="Search books"
        placeholder="Book or author name"
        className="min-h-14 w-full rounded-card border border-line px-4"
      />
      <div className="mt-3 flex gap-2">
        {LANGS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => useStore.setState({ lang: id })}
            aria-pressed={lang === id}
            className={`min-h-12 rounded-full border px-4 ${lang === id ? "border-ink bg-ink text-bg" : "border-line"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-4 text-danger">{error}</p>}
      {ready && items.length === 0 && (
        <div className="mt-6 text-muted">
          <p>No books yet.</p>
          <EditGate>
            <button onClick={() => seedIfEmpty().catch((e) => setError(e.message))} className="mt-2 min-h-12 rounded-card border border-line px-4 text-ink">Load demo books</button>
          </EditGate>
        </div>
      )}
      {query && results.length === 0 && <p className="mt-6 text-muted">Not found.</p>}
      <ul className="mt-4">
        {results.map((r) => (
          <li key={r.id}>
            <button onClick={() => { go(r.shelfId, r.id); sceneRef.current?.scrollIntoView({ block: "start" }); }} className="min-h-16 w-full border-b border-line py-2 text-left">
              <span lang={r.lang} className="block font-medium">{r.title}</span>
              <span className="block text-muted">{r.author} · {describeLocation(r.shelfId, r.index)}</span>
            </button>
          </li>
        ))}
      </ul>
      <label className="mt-10 flex min-h-12 items-center gap-3 text-muted">
        <input type="checkbox" checked={canEdit} onChange={(e) => setEditMode(e.target.checked)} className="size-5" />
        Edit mode
      </label>
    </main>
  );
}
