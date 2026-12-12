import { UNITS } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { go } from "@/lib/urlState";

// Browse by door: same names as the real shelf
export default function DoorGrid() {
  const shelves = useStore((s) => s.shelves);
  return (
    <section aria-label="Browse by door" className="mt-6">
      <h2 className="mb-2 font-semibold">Browse by door</h2>
      <div className="grid grid-cols-2 gap-2">
        {UNITS.filter((u) => u.shelves > 0).map((u) => {
          const n = Object.entries(shelves).filter(([id]) => id.startsWith(`${u.id}-`)).reduce((a, [, s]) => a + s.books.length, 0);
          return (
            <button key={u.id} onClick={() => go(`${u.id}-S1`)} className="min-h-16 rounded-card border border-line p-3 text-left">
              <span className="block">{u.label}</span>
              <span className="text-sm text-muted">{n} books</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
