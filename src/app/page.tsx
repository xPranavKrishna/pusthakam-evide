"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { describeLocation } from "@/lib/describe";
import { UNITS } from "@/lib/layout";
import { buildIndex, search } from "@/lib/search";
import { seedShelves } from "@/lib/seed";

const Scene = dynamic(() => import("@/components/scene/Scene"), { ssr: false });
const ITEMS = buildIndex(seedShelves());

const LANGS = [["all", "All"], ["ml", "മലയാളം"], ["en", "English"]] as const;

export default function Home() {
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const results = search(ITEMS, query, { lang: lang === "all" ? undefined : (lang as "ml" | "en") });

  const sceneRef = useRef<HTMLDivElement>(null);
  const [unitId, shelfNo] = selected?.split("-S") ?? [];
  const title = selected ? `${UNITS.find((u) => u.id === unitId)?.label} · Shelf ${shelfNo}` : "Tap a shelf";

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="my-4 text-2xl font-semibold">Our Library</h1>
      <div ref={sceneRef} className="h-[55dvh]">
        <Scene selected={selected} onSelect={(id) => { console.log(id); setSelected(id); }} />
      </div>
      <div className="my-2 flex min-h-12 items-center justify-between">
        <span>{title}</span>
        {selected && <button onClick={() => setSelected(null)} className="min-h-12 rounded-card border border-line px-4">All shelves</button>}
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search books"
        placeholder="Book or author name"
        className="min-h-14 w-full rounded-card border border-line px-4"
      />
      <div className="mt-3 flex gap-2">
        {LANGS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setLang(id)}
            aria-pressed={lang === id}
            className={`min-h-12 rounded-full border px-4 ${lang === id ? "border-ink bg-ink text-bg" : "border-line"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {query && results.length === 0 && <p className="mt-6 text-muted">Not found.</p>}
      <ul className="mt-4">
        {results.map((r) => (
          <li key={r.id}>
            <button onClick={() => { setSelected(r.shelfId); sceneRef.current?.scrollIntoView({ block: "start" }); }} className="min-h-16 w-full border-b border-line py-2 text-left">
              <span lang={r.lang} className="block font-medium">{r.title}</span>
              <span className="block text-muted">{r.author} · {describeLocation(r.shelfId, r.index)}</span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
