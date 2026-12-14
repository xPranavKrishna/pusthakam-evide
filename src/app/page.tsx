"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import BookForm from "@/components/forms/BookForm";
import MoveSheet from "@/components/shelf/MoveSheet";
import Sheet from "@/components/ui/Sheet";
import { downloadBackup, parseBackup } from "@/lib/backup";
import FoundLabel from "@/components/shelf/FoundLabel";
import DoorGrid from "@/components/shelf/DoorGrid";
import SceneBoundary from "@/components/scene/SceneBoundary";
import { addRecent, setLargeText, useLargeText, useRecent } from "@/lib/local";
import BookCard from "@/components/shelf/BookCard";
import ShelfHeader from "@/components/shelf/ShelfHeader";
import ShelfStrip from "@/components/shelf/ShelfStrip";
import ResultList from "@/components/shelf/ResultList";
import SearchBar from "@/components/shelf/SearchBar";
import { search, type Hit } from "@/lib/search";
import EditGate from "@/components/auth/EditGate";
import AuthGate from "@/components/auth/AuthGate";
import { AUTH_MODE, setEditMode, useAccess } from "@/lib/access";
import { signOutFamily } from "@/lib/auth";
import { importShelves, seedIfEmpty, subscribeShelves } from "@/lib/data";
import { useStore } from "@/lib/store";
import { go, useUrlSync } from "@/lib/urlState";

const Scene = dynamic(() => import("@/components/scene/Scene"), { ssr: false, loading: () => <div className="h-full animate-pulse rounded-card bg-surface" aria-label="Loading 3D shelf" /> });

let webgl: boolean | undefined;
const hasWebGL = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));
const never = () => () => {};

function Library() {
  const { query, lang, category, bookId, items, ready, shelfId: selected, setShelves } = useStore();
  const { canEdit } = useAccess();
  const [error, setError] = useState("");
  useUrlSync();
  useEffect(() => subscribeShelves(setShelves, (e) => setError(e.message)), [setShelves]);
  const filters = { lang: lang === "all" ? undefined : lang, category };
  const results = search(items, query, filters);
  const filtering = lang !== "all" || !!category;
  // no search text: browse by the chosen language / type
  const browse = items.filter((b) => (!filters.lang || b.lang === filters.lang) && (!category || b.category === category));

  const sceneRef = useRef<HTMLDivElement>(null);
  const pickedAt = useRef(0);
  useEffect(() => { pickedAt.current = Date.now(); }, [selected]);
  // Double-click (mouse only) zooms out. Ignored right after zooming in, so the second click of a double-click on a shelf does not undo it.
  const onDouble = () => {
    if (selected && window.matchMedia("(pointer: fine)").matches && Date.now() - pickedAt.current > 700) go(null);
  };
  const canDraw = useSyncExternalStore(never, hasWebGL, () => true);
  const [listView, setListView] = useState(false);
  const [details, setDetails] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const recent = useRecent();
  const large = useLargeText();
  useEffect(() => { document.documentElement.toggleAttribute("data-compact", !large); }, [large]);
  useEffect(() => {
    if (query.trim().length < 2 || results.length === 0) return;
    const t = setTimeout(() => addRecent(query.trim()), 1200);
    return () => clearTimeout(t);
  }, [query, results.length]);
  const [form, setForm] = useState<{ book?: Hit } | null>(null);
  const [moving, setMoving] = useState(false);
  const guard = useRef<() => boolean>(() => false);
  const closeForm = () => { if (guard.current() && !window.confirm("Discard unsaved changes?")) return; setForm(null); };
  const onImport = async (file?: File) => {
    if (!file) return;
    try {
      const data = parseBackup(await file.text());
      if (!window.confirm(`Import ${Object.keys(data).length} shelves? Shelves in the file replace the current ones.`)) return;
      await importShelves(data);
      toast.success("Imported");
    } catch (e) { toast.error((e as Error).message); }
  };
  const show3d = canDraw && !listView;
  const book = items.find((b) => b.id === bookId);
  const pick = (b: Hit) => { go(b.shelfId, b.id); sceneRef.current?.scrollIntoView({ block: "start" }); };

  return (
    <main className="mx-auto max-w-xl p-4">
      {AUTH_MODE === "off" && <p className="border-b border-line text-center text-sm text-muted">No login yet</p>}
      <h1 lang="ml" className="mt-4 font-title text-3xl font-normal leading-snug">പ്രിയപ്പെട്ട പുസ്തകങ്ങൾ</h1>
      <p lang="en" className="mb-4 text-muted">Every book has a story. Every page has a world.</p>
      {canDraw && <button onClick={() => setListView(!listView)} className="mb-2 min-h-12 rounded-card border border-line px-4">{listView ? "3D view" : "List view"}</button>}
      <div ref={sceneRef}>
        {show3d && (
          <div onDoubleClick={onDouble} className="relative aspect-[5/4] max-h-[60dvh] w-full lg:aspect-auto lg:h-[60dvh]">
            <SceneBoundary onError={() => setListView(true)}>
              <Scene selected={selected} onSelect={(id) => { if (!selected && Date.now() - pickedAt.current < 500) return; go(id); }} onBackground={() => selected && go(null)} />
            </SceneBoundary>
            {selected && <FoundLabel />}
            {selected && (
              <button onClick={() => go(null)} aria-label="Zoom out to all shelves" className="absolute right-2 top-2 z-10 min-h-12 rounded-card border border-line bg-bg/90 px-3">⤢ Zoom out</button>
            )}
          </div>
        )}
      </div>
      <ShelfHeader shelfId={selected} book={book} onBack={() => go(null)} onDetails={() => setDetails(true)} />
      {selected && (
        <EditGate>
          <button onClick={() => setForm({})} className="mb-2 min-h-12 w-full rounded-card bg-ink px-4 text-bg">+ Add book</button>
        </EditGate>
      )}
      {selected && <ShelfStrip shelfId={selected} onAdd={() => setForm({})} />}
      <BookCard book={book} open={details} onClose={() => setDetails(false)}
        onEdit={() => { setDetails(false); setForm({ book }); }} onMove={() => { setDetails(false); setMoving(true); }} />
      <MoveSheet book={moving ? book : undefined} onClose={() => setMoving(false)} />
      <Sheet open={!!form} title={form?.book ? "Edit book" : "Add book"} onClose={closeForm}>
        {form && (form.book?.shelfId ?? selected) && (
          <BookForm shelfId={(form.book?.shelfId ?? selected)!} book={form.book} guardRef={guard} onDone={() => setForm(null)} />
        )}
      </Sheet>
      <SearchBar key={searchKey} />
      {!query && recent.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Recent searches">
          {recent.map((r) => (
            <button key={r} onClick={() => { useStore.setState({ query: r }); setSearchKey((k) => k + 1); }} className="min-h-12 rounded-full border border-line px-4">{r}</button>
          ))}
        </div>
      )}
      {filtering && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          Filter on: {lang !== "all" && <b>{{ ml: "മലയാളം", en: "English", other: "Other" }[lang]}</b>} {category && <b>{category}</b>}
          <button onClick={() => useStore.setState({ lang: "all", category: undefined })} className="min-h-12 rounded-card border border-line px-4">Clear filters</button>
        </p>
      )}
      {query && results.length > 0 && <p className="mt-2 text-sm text-muted">{results.length} found</p>}
      {!ready && !error && <div aria-hidden className="mt-6 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-card bg-surface" />)}</div>}
      {ready && !selected && !query && !filtering && <DoorGrid />}
      {error && <p role="alert" className="mt-4 text-danger">{error}</p>}
      {ready && items.length === 0 && (
        <div className="mt-6 text-muted">
          <p>No books yet.</p>
          <EditGate>
            <button onClick={() => seedIfEmpty().catch((e) => setError(e.message))} className="mt-2 min-h-12 rounded-card border border-line px-4 text-ink">Load demo books</button>
          </EditGate>
        </div>
      )}
      {query && results.length === 0 && <p className="mt-6 text-muted">Not found. Try fewer letters, the author name, or English spelling.</p>}
      {!query && filtering && browse.length === 0 && <p className="mt-6 text-muted">No books with this filter.</p>}
      <ResultList books={query ? results : show3d && !filtering ? [] : browse} onPick={pick} />
      <label className="mt-10 flex min-h-12 items-center gap-3 text-muted">
        <input type="checkbox" checked={canEdit} onChange={(e) => setEditMode(e.target.checked)} className="size-5" />
        Edit mode
      </label>
      <label className="flex min-h-12 items-center gap-3 text-muted">
        <input type="checkbox" checked={large} onChange={(e) => setLargeText(e.target.checked)} className="size-5" />
        Large text
      </label>
      {AUTH_MODE !== "off" && <button onClick={() => signOutFamily()} className="mt-2 min-h-12 rounded-card border border-line px-4 text-muted">Sign out</button>}
      <EditGate>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => downloadBackup(useStore.getState().shelves)} className="min-h-12 rounded-card border border-line px-4">Export backup</button>
          <label className="flex min-h-12 cursor-pointer items-center rounded-card border border-line px-4">
            Import backup
            <input type="file" accept="application/json" className="sr-only" onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
      </EditGate>
    </main>
  );
}

export default function Home() {
  return <AuthGate><Library /></AuthGate>;
}
