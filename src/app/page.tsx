"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import BookCard from "@/components/shelf/BookCard";
import ShelfHeader from "@/components/shelf/ShelfHeader";
import ShelfStrip from "@/components/shelf/ShelfStrip";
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
  const [details, setDetails] = useState(false);
  const show3d = canDraw && !listView;
  const book = items.find((b) => b.id === bookId);
  const pick = (b: Hit) => { go(b.shelfId, b.id); sceneRef.current?.scrollIntoView({ block: "start" }); };

  return (
    <main className="mx-auto max-w-xl p-4">
      {AUTH_MODE === "off" && <p className="border-b border-line text-center text-sm text-muted">No login yet</p>}
      <h1 className="my-4 text-2xl font-semibold">Our Library</h1>
      {canDraw && <button onClick={() => setListView(!listView)} className="mb-2 min-h-12 rounded-card border border-line px-4">{listView ? "3D view" : "List view"}</button>}
      <div ref={sceneRef}>
        {show3d && <div className="h-[55dvh]"><Scene selected={selected} onSelect={(id) => go(id)} /></div>}
      </div>
      <ShelfHeader shelfId={selected} book={book} onBack={() => go(null)} onDetails={() => setDetails(true)} />
      {selected && <ShelfStrip shelfId={selected} />}
      <BookCard book={book} open={details} onClose={() => setDetails(false)} />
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
