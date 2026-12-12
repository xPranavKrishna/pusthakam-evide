import EditGate from "@/components/auth/EditGate";
import BookActions from "./BookActions";
import Sheet from "@/components/ui/Sheet";
import { describeLocation } from "@/lib/describe";
import type { Hit } from "@/lib/search";

const Row = ({ label, value }: { label: string; value?: string | number }) =>
  value ? <div className="border-b border-line py-2"><dt className="text-sm text-muted">{label}</dt><dd>{value}</dd></div> : null;

type Props = { book?: Hit; open: boolean; onClose: () => void; onEdit: () => void; onMove: () => void };

export default function BookCard({ book, open, onClose, onEdit, onMove }: Props) {
  return (
    <Sheet open={open && !!book} title="Book details" onClose={onClose}>
      {book && (
        <div lang={book.lang}>
          <p className="text-xl font-semibold">{book.title}</p>
          <p className="mb-3 text-muted">{book.author}</p>
          <p className={`mb-3 rounded-card px-3 py-2 ${book.borrowedBy ? "bg-accent/20" : "bg-bg"}`}>
            {book.borrowedBy ? `Borrowed by ${book.borrowedBy}` : "In library"}
          </p>
          <p className="mb-3">{describeLocation(book.shelfId, book.index)}</p>
          <dl>
            <Row label="Title in English letters" value={book.titleRoman} />
            <Row label="Author in English letters" value={book.authorRoman} />
            <Row label="Language" value={{ ml: "മലയാളം", en: "English", other: "Other" }[book.lang]} />
            <Row label="Category" value={book.category} />
            <Row label="Publisher" value={book.publisher} />
            <Row label="Year" value={book.year} />
            <Row label="Volume" value={book.volume} />
            <Row label="Tags" value={book.tags?.join(", ")} />
            <Row label="Note" value={book.note} />
          </dl>
          <EditGate><BookActions book={book} onEdit={onEdit} onMove={onMove} onDone={onClose} /></EditGate>
        </div>
      )}
    </Sheet>
  );
}
