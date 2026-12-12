"use client";
import { useEffect, useRef } from "react";
import { closestCenter, DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS as DndCSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import EditGate from "@/components/auth/EditGate";
import { useAccess } from "@/lib/access";
import { reorderShelf } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { go } from "@/lib/urlState";

const EMPTY: Book[] = [];
const LANG = { ml: "മലയാളം", en: "English", other: "Other" };
const small = "min-h-10 min-w-10 rounded-card border border-line";

type CardProps = { b: Book; i: number; last: boolean; selected: boolean; canEdit: boolean; onPick: () => void; onMove: (d: -1 | 1) => void };

function Card({ b, i, last, selected, canEdit, onPick, onMove }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: b.id });
  return (
    <li ref={setNodeRef} data-id={b.id} style={{ transform: DndCSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 }} className="shrink-0 snap-center">
      <button onClick={onPick} aria-pressed={selected} className={`min-h-28 w-40 rounded-card border p-3 text-left ${selected ? "border-accent bg-accent/20" : "border-line"}`}>
        <span className="text-sm text-muted">{i + 1}</span>
        <span lang={b.lang} className="block font-medium">{b.title}</span>
        <span lang={b.lang} className="block text-sm text-muted">{b.author}</span>
        <span className="mt-1 inline-block rounded-full border border-line px-2 text-xs">{LANG[b.lang]}</span>
        {b.volume && <span className="ml-1 text-xs text-muted">Vol. {b.volume}</span>}
        {b.borrowedBy && <span className="block text-xs">Borrowed</span>}
      </button>
      {canEdit && (
        <div className="mt-1 flex gap-1">
          <button {...attributes} {...listeners} aria-label="Drag to move" className={`${small} flex-1 touch-none`}>⠿</button>
          <button onClick={() => onMove(-1)} disabled={i === 0} aria-label="Move left" className={`${small} disabled:opacity-40`}>◀</button>
          <button onClick={() => onMove(1)} disabled={last} aria-label="Move right" className={`${small} disabled:opacity-40`}>▶</button>
        </div>
      )}
    </li>
  );
}

// Books of the open shelf, left to right. Titles are normal HTML, so Malayalam looks right.
export default function ShelfStrip({ shelfId, onAdd }: { shelfId: string; onAdd: () => void }) {
  const books = useStore((s) => s.shelves[shelfId]?.books) ?? EMPTY;
  const bookId = useStore((s) => s.bookId);
  const ready = useStore((s) => s.ready);
  const { canEdit } = useAccess();
  const box = useRef<HTMLUListElement>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  // keep the selected card in view (sideways only, so the page does not jump)
  useEffect(() => {
    const list = box.current;
    const el = bookId ? list?.querySelector<HTMLElement>(`[data-id="${CSS.escape(bookId)}"]`) : null;
    if (!list || !el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.clientWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }, [bookId, shelfId, books.length]);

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

  const reorder = (from: number, to: number) => {
    const ids = arrayMove(books.map((b) => b.id), from, to);
    reorderShelf(shelfId, ids).catch((e) => toast.error((e as Error).message));
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    reorder(books.findIndex((b) => b.id === active.id), books.findIndex((b) => b.id === over.id));
  };

  if (ready && books.length === 0) {
    return (
      <div className="my-4 rounded-card border border-line p-4 text-center">
        <p className="text-muted">No books on this shelf yet.</p>
        <EditGate><button onClick={onAdd} className="mt-3 min-h-14 w-full rounded-card bg-ink px-4 text-bg">Add first book</button></EditGate>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={books.map((b) => b.id)} strategy={horizontalListSortingStrategy}>
        <ul ref={box} aria-label="Books on this shelf, left to right" className="my-3 flex snap-x gap-2 overflow-x-auto pb-2">
          {books.map((b, i) => (
            <Card key={b.id} b={b} i={i} last={i === books.length - 1} selected={b.id === bookId} canEdit={canEdit}
              onPick={() => go(shelfId, b.id)} onMove={(d) => reorder(i, i + d)} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
