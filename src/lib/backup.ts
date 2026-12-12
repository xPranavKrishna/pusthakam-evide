import { z } from "zod";
import { SHELF_IDS } from "./layout";
import { CATEGORIES, type ShelfDoc } from "./types";

const opt = z.string().optional();
const book = z.object({
  id: z.string().min(1), title: z.string().min(1), titleRoman: opt, author: opt, authorRoman: opt,
  lang: z.enum(["ml", "en", "other"]), category: z.enum(CATEGORIES).optional(), publisher: opt,
  year: z.number().optional(), volume: opt, tags: z.array(z.string()).optional(), note: opt,
  borrowedBy: opt, addedAt: z.number(),
});
const shelf = z.object({ unitId: z.string(), shelfNo: z.number(), books: z.array(book), updatedAt: z.number() });
const file = z.object({
  app: z.literal("pusthakam-evide"), version: z.literal(1),
  shelves: z.record(z.string(), shelf).refine((s) => Object.keys(s).every((k) => SHELF_IDS.includes(k)), "Unknown shelf name in file"),
});

export const toBackupJson = (shelves: Record<string, ShelfDoc>) =>
  JSON.stringify({ app: "pusthakam-evide", version: 1, shelves }, null, 2);

export function parseBackup(text: string): Record<string, ShelfDoc> {
  const r = file.safeParse(JSON.parse(text));
  if (!r.success) throw new Error("This is not a valid backup file");
  return r.data.shelves as Record<string, ShelfDoc>;
}

export function downloadBackup(shelves: Record<string, ShelfDoc>) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([toBackupJson(shelves)], { type: "application/json" }));
  a.download = `library-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
