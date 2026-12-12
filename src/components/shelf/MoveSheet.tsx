"use client";
import { useState } from "react";
import { toast } from "sonner";
import Sheet from "@/components/ui/Sheet";
import { moveBook } from "@/lib/data";
import { UNITS } from "@/lib/layout";
import type { Hit } from "@/lib/search";
import { go } from "@/lib/urlState";

const field = "min-h-12 w-full rounded-card border border-line bg-bg px-3";
const PLACES = UNITS.filter((u) => u.shelves > 0);

export default function MoveSheet({ book, onClose }: { book?: Hit; onClose: () => void }) {
  const [unit, setUnit] = useState(PLACES[0].id);
  const [no, setNo] = useState(1);
  const [mode, setMode] = useState<"end" | "start">("end");
  const u = PLACES.find((p) => p.id === unit)!;
  const to = `${unit}-S${Math.min(no, u.shelves)}`;

  const move = async () => {
    if (!book) return;
    try {
      await moveBook(book.shelfId, book.id, to, { mode });
      toast.success("Moved");
      go(to, book.id);
      onClose();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <Sheet open={!!book} title="Move to another shelf" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <label>Door / compartment
          <select value={unit} onChange={(e) => { setUnit(e.target.value); setNo(1); }} className={field}>
            {PLACES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label>Shelf (1 = top)
          <select value={Math.min(no, u.shelves)} onChange={(e) => setNo(Number(e.target.value))} className={field}>
            {Array.from({ length: u.shelves }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
        <label>Place
          <select value={mode} onChange={(e) => setMode(e.target.value as "end" | "start")} className={field}>
            <option value="end">At the end</option>
            <option value="start">At the start</option>
          </select>
        </label>
        <button onClick={move} disabled={to === book?.shelfId} className="min-h-12 rounded-card bg-ink px-4 text-bg disabled:opacity-50">Move here</button>
      </div>
    </Sheet>
  );
}
