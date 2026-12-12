import { collection, doc, getDocsFromServer, onSnapshot, runTransaction, writeBatch } from "firebase/firestore";
import { assertCanWrite } from "./access";
import { getDb } from "./firebase";
import { seedShelves } from "./seed";
import type { Book, ShelfDoc } from "./types";

export type Position = { mode: "end" | "start" | "after"; afterBookId?: string };

const stripUndefined = <T>(v: T): T => JSON.parse(JSON.stringify(v));

export function subscribeShelves(cb: (s: Record<string, ShelfDoc>) => void, onError: (e: Error) => void) {
  return onSnapshot(
    collection(getDb(), "shelves"),
    (snap) => cb(Object.fromEntries(snap.docs.map((d) => [d.id, d.data() as ShelfDoc]))),
    onError,
  );
}

// Read shelves, change their book lists, save. All or nothing. Needs internet.
async function edit<T>(ids: string[], change: (books: Record<string, Book[]>) => T): Promise<T> {
  assertCanWrite();
  const db = getDb();
  return runTransaction(db, async (tx) => {
    const books: Record<string, Book[]> = {};
    for (const id of new Set(ids)) books[id] = ((await tx.get(doc(db, "shelves", id))).data() as ShelfDoc | undefined)?.books ?? [];
    const result = change(books);
    for (const [id, list] of Object.entries(books)) {
      const [unitId, n] = id.split("-S");
      tx.set(doc(db, "shelves", id), stripUndefined({ unitId, shelfNo: Number(n), books: list, updatedAt: Date.now() }));
    }
    return result;
  });
}

const find = (list: Book[], id: string) => {
  const i = list.findIndex((b) => b.id === id);
  if (i < 0) throw new Error("Book not found on this shelf");
  return i;
};

const place = (list: Book[], book: Book, p: Position) => {
  const i = p.mode === "start" ? 0 : p.mode === "after" && p.afterBookId ? find(list, p.afterBookId) + 1 : list.length;
  list.splice(i, 0, book);
};

export const addBook = (shelfId: string, book: Book, p: Position) => edit([shelfId], (s) => place(s[shelfId], book, p));

export const updateBook = (shelfId: string, book: Book) =>
  edit([shelfId], (s) => { s[shelfId][find(s[shelfId], book.id)] = book; });

// Returns what was removed, for Undo
export const deleteBook = (shelfId: string, bookId: string) =>
  edit([shelfId], (s) => {
    const index = find(s[shelfId], bookId);
    return { book: s[shelfId].splice(index, 1)[0], index };
  });

export const moveBook = (from: string, bookId: string, to: string, p: Position) =>
  edit([from, to], (s) => {
    const [book] = s[from].splice(find(s[from], bookId), 1);
    place(s[to], book, p);
  });

export const reorderShelf = (shelfId: string, orderedIds: string[]) =>
  edit([shelfId], (s) => {
    const rank = (b: Book) => (orderedIds.indexOf(b.id) + 1) || orderedIds.length + 1;
    s[shelfId].sort((a, b) => rank(a) - rank(b));
  });

// Replaces the shelves found in a backup file
export async function importShelves(shelves: Record<string, ShelfDoc>) {
  assertCanWrite();
  const db = getDb();
  const batch = writeBatch(db);
  for (const [id, shelf] of Object.entries(shelves)) batch.set(doc(db, "shelves", id), stripUndefined(shelf));
  await batch.commit();
}

export async function seedIfEmpty() {
  assertCanWrite();
  const db = getDb();
  if (!(await getDocsFromServer(collection(db, "shelves"))).empty) return;
  const batch = writeBatch(db);
  for (const [id, shelf] of Object.entries(seedShelves())) batch.set(doc(db, "shelves", id), stripUndefined(shelf));
  await batch.commit();
}
