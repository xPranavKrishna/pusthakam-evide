"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { describeLocation } from "@/lib/describe";
import { UNITS } from "@/lib/layout";
import ResultList from "@/components/shelf/ResultList";
import SearchBar from "@/components/shelf/SearchBar";
import { search, type Hit } from "@/lib/search";
import EditGate from "@/components/auth/EditGate";
import { AUTH_MODE, setEditMode, useAccess } from "@/lib/access";
import { seedIfEmpty, subscribeShelves } from "@/lib/data";
import { useStore } from "@/lib/store";
import { go, useUrlSync } from "@/lib/urlState";

const Scene = dynamic(() => import("@/components/scene/Scene"), { ssr: false });

let webgl: boolean | undefined;
const hasWebGL = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));
const never = () => () => {};

export default function Home() {
  const { query, lang, category, bookId, items, ready, shelfId: selected, setShelves } = useStore();
  const { canEdit } = useAccess();
  const [error, setError] = useState("");
  useUrlSync();
  useEffect(() => subscribeShelves(setShelves, (e) => setError(e.message)), [setShelves]);
  const results = search(items, query, { lang: lang === "all" ? undefined : lang, category });

  const sceneRef = useRef<HTMLDivElement>(null);
  const canDraw = useSyncExternalStore(never, hasWebGL, () => true);
  const [listView, setListView] = useState(false);
  const show3d = canDraw && !listView;
  const book = items.find((b) => b.id === bookId);
  const pick = (b: Hit) => { go(b.shelfId, b.id); sceneRef.current?.scrollIntoView({ block: "start" }); };
  const [unitId, shelfNo] = selected?.split("-S") ?? [];
  const title = selected ? `${UNITS.find((u) => u.id === unitId)?.label} · Shelf ${shelfNo}` : "Tap a shelf";

  return (
    <main className="mx-auto max-w-xl p-4">
      {AUTH_MODE === "off" && <p className="border-b border-line text-center text-sm text-muted">No login yet</p>}
      <h1 className="my-4 text-2xl font-semibold">Our Library</h1>
      {canDraw && <button onClick={() => setListView(!listView)} className="mb-2 min-h-12 rounded-card border border-line px-4">{listView ? "3D view" : "List view"}</button>}
      <div ref={sceneRef}>
        {show3d && <div className="h-[55dvh]"><Scene selected={selected} onSelect={(id) => go(id)} /></div>}
      </div>
      <div className="my-2 flex min-h-12 items-center justify-between">
        <div aria-live="polite">
          {book && <p lang={book.lang} className="font-semibold">{book.title}</p>}
          <p>{book ? describeLocation(book.shelfId, book.index) : title}</p>
          {selected && <p className="text-sm text-muted">Left/right as you face the shelf</p>}
        </div>
        {selected && <button onClick={() => go(null)} className="min-h-12 rounded-card border border-line px-4">All shelves</button>}
      </div>
      <SearchBar />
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
      <ResultList books={query ? results : show3d ? [] : items} onPick={pick} />
      <label className="mt-10 flex min-h-12 items-center gap-3 text-muted">
        <input type="checkbox" checked={canEdit} onChange={(e) => setEditMode(e.target.checked)} className="size-5" />
        Edit mode
      </label>
    </main>
  );
}
