import { describeLocation } from "@/lib/describe";
import { UNITS } from "@/lib/layout";
import type { Hit } from "@/lib/search";

type Props = { shelfId: string | null; book?: Hit; onBack: () => void; onDetails: () => void };

export default function ShelfHeader({ shelfId, book, onBack, onDetails }: Props) {
  const [unitId, no] = shelfId?.split("-S") ?? [];
  const title = shelfId ? `${UNITS.find((u) => u.id === unitId)?.label} · Shelf ${no}` : "Tap a shelf";
  return (
    <div className="my-2 flex min-h-12 items-start justify-between gap-3">
      <div aria-live="polite">
        {book && <p lang={book.lang} className="font-semibold">{book.title}</p>}
        <p>{book ? describeLocation(book.shelfId, book.index) : title}</p>
        {shelfId && <p className="text-sm text-muted">{title} · Left/right as you face the shelf</p>}
      </div>
      {shelfId && (
        <div className="flex shrink-0 flex-col gap-2">
          <button onClick={onBack} className="min-h-12 rounded-card border border-line px-4">All shelves</button>
          {book && <button onClick={onDetails} className="min-h-12 rounded-card border border-ink bg-ink px-4 text-bg">Details</button>}
        </div>
      )}
    </div>
  );
}
