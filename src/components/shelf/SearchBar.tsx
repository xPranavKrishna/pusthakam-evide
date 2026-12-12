"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/types";

const LANGS = [["all", "All"], ["ml", "മലയാളം"], ["en", "English"], ["other", "Other"]] as const;

export default function SearchBar() {
  const { lang, category } = useStore();
  const [text, setText] = useState(() => useStore.getState().query);
  useEffect(() => {
    const t = setTimeout(() => useStore.setState({ query: text }), 150);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <div>
      <div className="flex gap-2">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search books" placeholder="Book or author name" className="min-h-14 w-full rounded-card border border-line px-4" />
        {text && <button onClick={() => setText("")} className="min-h-14 rounded-card border border-line px-4">Clear</button>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {LANGS.map(([id, label]) => (
          <button key={id} onClick={() => useStore.setState({ lang: id })} aria-pressed={lang === id} className={`min-h-12 rounded-full border px-4 ${lang === id ? "border-ink bg-ink text-bg" : "border-line"}`}>{label}</button>
        ))}
        <select aria-label="Category" value={category ?? ""} onChange={(e) => useStore.setState({ category: (e.target.value || undefined) as Category | undefined })} className="min-h-12 max-w-full rounded-card border border-line px-3">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
    </div>
  );
}
