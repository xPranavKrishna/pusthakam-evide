export type Lang = "ml" | "en" | "other";

export const CATEGORIES = [
  "Novel", "Short stories", "Poetry", "Drama", "Biography / Autobiography",
  "History", "Politics", "Philosophy", "Religion", "Science", "Children",
  "Reference / Dictionary", "Magazine / Journal", "Textbook", "Travel",
  "Essays / Criticism", "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Book = {
  id: string;
  title: string;
  titleRoman?: string;
  author?: string;
  authorRoman?: string;
  lang: Lang;
  category?: Category;
  publisher?: string;
  year?: number;
  volume?: string;
  tags?: string[];
  note?: string;
  borrowedBy?: string;
  addedAt: number;
};

export type ShelfDoc = {
  unitId: string;
  shelfNo: number; // 1 = top
  books: Book[]; // LEFT -> RIGHT as you face the shelf
  updatedAt: number;
};

export type SearchItem = {
  bookId: string; title: string; author?: string; lang: Lang;
  shelfId: string; index: number;
};
