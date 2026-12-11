import Fuse from "fuse.js";
import type { Book, Category, Lang, ShelfDoc } from "./types";

export const norm = (s: string) =>
  s.normalize("NFC").replace(/[\u200c\u200d]/g, "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").trim();

export type Hit = Book & { shelfId: string; index: number };
export type Filters = { lang?: Lang; category?: Category };

export const buildIndex = (shelves: Record<string, ShelfDoc>): Hit[] =>
  Object.entries(shelves).flatMap(([shelfId, s]) => s.books.map((b, index) => ({ ...b, shelfId, index })));

export function search(items: Hit[], query: string, { lang, category }: Filters = {}): Hit[] {
  const list = items.filter((b) => (!lang || b.lang === lang) && (!category || b.category === category));
  const q = norm(query);
  if (!q) return [];
  const fuse = new Fuse(list, {
    keys: ["title", "titleRoman", "author", "authorRoman", "publisher", "tags"],
    threshold: 0.35, ignoreLocation: true, minMatchCharLength: 2,
    getFn: (obj, path) => {
      const v = Fuse.config.getFn(obj, path);
      return Array.isArray(v) ? v.map(norm) : typeof v === "string" ? norm(v) : "";
    },
  });
  return fuse.search(q).map((r) => r.item);
}
