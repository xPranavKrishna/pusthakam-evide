import { describeLocation } from "@/lib/describe";
import { UNITS } from "@/lib/layout";
import type { Hit } from "@/lib/search";

type Props = { shelfId: string | null; book?: Hit; onBack: () => void; onDetails: () => void };

export default function ShelfHeader({ shelfId, book, onBack, onDetails }: Props) {
  const [unitId, no] = shelfId?.split("-S") ?? [];
  const title = shelfId ? `${UNITS.find((u) => u.id === unitId)?.label} · Shelf ${no}` : "Tap a shelf";
  return (
    <div className="my-3 flex flex-col gap-3">
      <div aria-live="polite">
        {book ? (
          <>
            <p lang={book.lang} className="font-semibold">{book.title}</p>
            <p>{describeLocation(book.shelfId, book.index)}</p>
          </>
        ) : <p>{title}</p>}
        {shelfId && <p className="text-sm text-muted">Left and right are as you face the shelf</p>}
      </div>
      {shelfId && (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={onBack} className={`min-h-12 rounded-card border border-line px-4 ${book ? "" : "col-span-2"}`}>All shelves</button>
          {book && <button onClick={onDetails} className="min-h-12 rounded-card border border-ink bg-ink px-4 text-bg">Details</button>}
        </div>
      )}
    </div>
  );
}
