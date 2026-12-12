import { describeLocation } from "@/lib/describe";
import type { Hit } from "@/lib/search";

export default function ResultList({ books, onPick }: { books: Hit[]; onPick: (b: Hit) => void }) {
  return (
    <ul className="mt-4">
      {books.map((b) => (
        <li key={b.id}>
          <button onClick={() => onPick(b)} className="min-h-16 w-full border-b border-line py-2 text-left">
            <span lang={b.lang} className="block font-medium">{b.title}</span>
            <span className="block text-muted">
              {b.author} <span className="rounded-full border border-line px-2 text-sm">{b.lang === "ml" ? "മലയാളം" : b.lang === "en" ? "English" : "Other"}</span>
            </span>
            <span className="block text-sm text-muted">{describeLocation(b.shelfId, b.index)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
