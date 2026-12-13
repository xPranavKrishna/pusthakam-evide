import { create } from "zustand";
import { buildIndex, type Hit } from "./search";
import type { Category, ShelfDoc } from "./types";

type State = {
  shelves: Record<string, ShelfDoc>; items: Hit[]; ready: boolean;
  query: string; lang: "all" | "ml" | "en" | "other"; category?: Category;
  shelfId: string | null; bookId: string | null; fresh: string | null; label: { x: number; y: number; w: number; text: string; lang: string } | null;
  setShelves: (s: Record<string, ShelfDoc>) => void;
};

export const useStore = create<State>((set) => ({
  shelves: {}, items: [], ready: false,
  query: "", lang: "all",
  shelfId: null, bookId: null, fresh: null, label: null,
  // search index is rebuilt only here
  setShelves: (shelves) => set({ shelves, items: buildIndex(shelves), ready: true }),
}));
