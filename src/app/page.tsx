"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import BookForm from "@/components/forms/BookForm";
import MoveSheet from "@/components/shelf/MoveSheet";
import Sheet from "@/components/ui/Sheet";
import { downloadBackup, parseBackup } from "@/lib/backup";
import BookCard from "@/components/shelf/BookCard";
import ShelfHeader from "@/components/shelf/ShelfHeader";
import ShelfStrip from "@/components/shelf/ShelfStrip";
import ResultList from "@/components/shelf/ResultList";
import SearchBar from "@/components/shelf/SearchBar";
import { search, type Hit } from "@/lib/search";
import EditGate from "@/components/auth/EditGate";
import { AUTH_MODE, setEditMode, useAccess } from "@/lib/access";
import { importShelves, seedIfEmpty, subscribeShelves } from "@/lib/data";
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
  const filters = { lang: lang === "all" ? undefined : lang, category };
  const results = search(items, query, filters);
  const filtering = lang !== "all" || !!category;
  // no search text: browse by the chosen language / type
  const browse = items.filter((b) => (!filters.lang || b.lang === filters.lang) && (!category || b.category === category));

  const sceneRef = useRef<HTMLDivElement>(null);
  const canDraw = useSyncExternalStore(never, hasWebGL, () => true);
  const [listView, setListView] = useState(false);
  const [details, setDetails] = useState(false);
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
      <h1 className="my-4 text-2xl font-semibold">Our Library</h1>
      {canDraw && <button onClick={() => setListView(!listView)} className="mb-2 min-h-12 rounded-card border border-line px-4">{listView ? "3D view" : "List view"}</button>}
      <div ref={sceneRef}>
        {show3d && <div className="h-[55dvh]"><Scene selected={selected} onSelect={(id) => go(id)} /></div>}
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
      <SearchBar />
      {filtering && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          Filter on: {lang !== "all" && <b>{{ ml: "മലയാളം", en: "English", other: "Other" }[lang]}</b>} {category && <b>{category}</b>}
          <button onClick={() => useStore.setState({ lang: "all", category: undefined })} className="min-h-12 rounded-card border border-line px-4">Clear filters</button>
        </p>
      )}
      {query && results.length > 0 && <p className="mt-2 text-sm text-muted">{results.length} found</p>}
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
      {!query && filtering && browse.length === 0 && <p className="mt-6 text-muted">No books with this filter.</p>}
      <ResultList books={query ? results : show3d && !filtering ? [] : browse} onPick={pick} />
      <label className="mt-10 flex min-h-12 items-center gap-3 text-muted">
        <input type="checkbox" checked={canEdit} onChange={(e) => setEditMode(e.target.checked)} className="size-5" />
        Edit mode
      </label>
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
