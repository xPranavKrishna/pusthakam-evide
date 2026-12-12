"use client";
import { useState } from "react";
import { toast } from "sonner";
import { addBook, deleteBook, updateBook } from "@/lib/data";
import type { Hit } from "@/lib/search";
import { useStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { go } from "@/lib/urlState";

const plain = (h: Hit): Book => { const o: Partial<Hit> = { ...h }; delete o.shelfId; delete o.index; return o as Book; };
const btn = "min-h-12 rounded-card border border-line px-4";
const fail = (e: unknown) => toast.error((e as Error).message);

export default function BookActions({ book, onEdit, onMove, onDone }: { book: Hit; onEdit: () => void; onMove: () => void; onDone: () => void }) {
  const [who, setWho] = useState("");

  const del = async () => {
    const prev = useStore.getState().shelves[book.shelfId]?.books[book.index - 1]?.id;
    try {
      const { book: gone, index } = await deleteBook(book.shelfId, book.id);
      onDone();
      go(book.shelfId);
      toast("Deleted", { duration: 8000, action: { label: "Undo", onClick: async () => {
        try {
          await addBook(book.shelfId, gone, prev ? { mode: "after", afterBookId: prev } : { mode: index === 0 ? "start" : "end" })
            .catch(() => addBook(book.shelfId, gone, { mode: "end" }));
          go(book.shelfId, gone.id);
        } catch (e) { fail(e); }
      } } });
    } catch (e) { fail(e); }
  };

  const borrow = (name?: string) => updateBook(book.shelfId, { ...plain(book), borrowedBy: name }).then(() => setWho("")).catch(fail);

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={onEdit} className={btn}>Edit</button>
        <button onClick={onMove} className={btn}>Move</button>
        <button onClick={del} className={`${btn} text-danger`}>Delete</button>
      </div>
      {book.borrowedBy
        ? <button onClick={() => borrow(undefined)} className={btn}>Mark as returned</button>
        : (
          <div className="flex gap-2">
            <input value={who} onChange={(e) => setWho(e.target.value)} placeholder="Borrowed by" aria-label="Borrowed by" className="min-h-12 w-full rounded-card border border-line bg-bg px-3" />
            <button disabled={!who.trim()} onClick={() => borrow(who.trim())} className={`${btn} shrink-0 disabled:opacity-50`}>Lend</button>
          </div>
        )}
    </div>
  );
}
