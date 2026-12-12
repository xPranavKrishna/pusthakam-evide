"use client";
import { useEffect, useState, type MutableRefObject } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { describeLocation } from "@/lib/describe";
import { addBook, updateBook } from "@/lib/data";
import { romanize } from "@/lib/romanize";
import { norm, type Hit } from "@/lib/search";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Book, type Category, type Lang } from "@/lib/types";
import { go } from "@/lib/urlState";

const thisYear = new Date().getFullYear();
const schema = z.object({
  lang: z.enum(["ml", "en", "other"]),
  title: z.string().trim().min(1, "Book name is required"),
  author: z.string(), category: z.string(), titleRoman: z.string(), authorRoman: z.string(), publisher: z.string(),
  year: z.string().refine((v) => !v.trim() || (/^\d{4}$/.test(v.trim()) && +v >= 1000 && +v <= thisYear), `Year must be between 1000 and ${thisYear}`),
  volume: z.string(), tags: z.string(), note: z.string(),
  where: z.enum(["end", "start", "after"]), afterBookId: z.string(),
});
type V = z.infer<typeof schema>;

const blank: V = { lang: "ml", title: "", author: "", category: "", titleRoman: "", authorRoman: "", publisher: "", year: "", volume: "", tags: "", note: "", where: "end", afterBookId: "" };
const clean = (s: string) => s.trim() || undefined;
const field = "min-h-12 w-full rounded-card border border-line bg-bg px-3";
const LANGS: [Lang, string][] = [["ml", "മലയാളം"], ["en", "English"], ["other", "Other"]];

function toBook(v: V, old?: Book): Book {
  return {
    ...old, id: old?.id ?? crypto.randomUUID(), addedAt: old?.addedAt ?? Date.now(),
    title: v.title.trim(), lang: v.lang, author: clean(v.author), category: (clean(v.category) as Category | undefined),
    titleRoman: clean(v.titleRoman), authorRoman: clean(v.authorRoman), publisher: clean(v.publisher),
    year: v.year.trim() ? Number(v.year) : undefined, volume: clean(v.volume),
    tags: v.tags.split(",").map((t) => t.trim()).filter(Boolean), note: clean(v.note),
  };
}

type Props = { shelfId: string; book?: Hit; guardRef: MutableRefObject<() => boolean>; onDone: () => void };

export default function BookForm({ shelfId, book, guardRef, onDone }: Props) {
  const books = useStore((s) => s.shelves[shelfId]?.books) ?? [];
  const [dup, setDup] = useState<{ hit: Hit; v: V; next: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const defaults: V = book ? {
    ...blank, lang: book.lang, title: book.title, author: book.author ?? "", category: book.category ?? "",
    titleRoman: book.titleRoman ?? "", authorRoman: book.authorRoman ?? "", publisher: book.publisher ?? "",
    year: book.year?.toString() ?? "", volume: book.volume ?? "", tags: book.tags?.join(", ") ?? "", note: book.note ?? "",
  } : { ...blank, lang: ((typeof localStorage !== "undefined" && localStorage.getItem("lastLang")) as Lang) || "ml" };

  const { register, handleSubmit, control, setValue, reset, setFocus, formState: { errors, isDirty, dirtyFields } } =
    useForm<V>({ resolver: zodResolver(schema), defaultValues: defaults });
  const [lang, title, author, where, afterId] = useWatch({ control, name: ["lang", "title", "author", "where", "afterBookId"] });

  useEffect(() => { guardRef.current = () => isDirty; return () => { guardRef.current = () => false; }; }, [guardRef, isDirty]);

  // Malayalam names get English letters automatically, until the user edits them
  useEffect(() => {
    if (lang !== "ml") return;
    if (dirtyFields.title && !dirtyFields.titleRoman) setValue("titleRoman", romanize(title));
    if (dirtyFields.author && !dirtyFields.authorRoman) setValue("authorRoman", romanize(author));
  }, [lang, title, author, dirtyFields.title, dirtyFields.author, dirtyFields.titleRoman, dirtyFields.authorRoman, setValue]);

  const findDup = (v: V) => useStore.getState().items.find((h) =>
    h.id !== book?.id && norm(h.title) === norm(v.title) && norm(h.volume ?? "") === norm(v.volume));

  const save = async (v: V, next: boolean, force = false) => {
    const hit = !force && findDup(v);
    if (hit) return setDup({ hit, v, next });
    setDup(null);
    setBusy(true);
    const b = toBook(v, book);
    try {
      if (book) await updateBook(shelfId, b);
      else await addBook(shelfId, b, { mode: v.where, afterBookId: v.afterBookId || undefined });
    } catch (e) {
      setBusy(false);
      return void toast.error((e as Error).message);
    }
    setBusy(false);
    localStorage.setItem("lastLang", v.lang);
    toast.success(book ? "Saved" : "Added");
    useStore.setState({ fresh: b.id });
    setTimeout(() => useStore.setState({ fresh: null }), 1500);
    go(shelfId, b.id);
    if (next && !book) {
      reset({ ...blank, lang: v.lang, category: v.category, where: "after", afterBookId: b.id });
      setTimeout(() => setFocus("title"), 0);
    } else onDone();
  };

  const submit = (next: boolean) => handleSubmit((v) => save(v, next));
  const err = (m?: string) => m && <p role="alert" className="text-sm text-danger">{m}</p>;

  return (
    <form onSubmit={submit(false)} className="flex flex-col gap-3">
      <fieldset className="flex gap-2">
        <legend className="mb-1 text-sm text-muted">Language *</legend>
        {LANGS.map(([id, label]) => (
          <label key={id} className={`flex min-h-12 flex-1 items-center justify-center rounded-card border ${lang === id ? "border-ink bg-ink text-bg" : "border-line"}`}>
            <input type="radio" value={id} {...register("lang")} className="sr-only" />{label}
          </label>
        ))}
      </fieldset>
      <label>Book name *<input {...register("title")} lang={lang} autoFocus className={field} />{err(errors.title?.message)}</label>
      <label>Author<input {...register("author")} lang={lang} className={field} /></label>
      <label>Type
        <select {...register("category")} className={field}>
          <option value="">Not set</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <details className="rounded-card border border-line p-3">
        <summary className="min-h-12 cursor-pointer">More details</summary>
        <div className="flex flex-col gap-3">
          <label>Book name in English letters<input {...register("titleRoman")} className={field} /></label>
          <label>Author in English letters<input {...register("authorRoman")} className={field} /></label>
          <label>Publisher<input {...register("publisher")} className={field} /></label>
          <label>Year<input {...register("year")} inputMode="numeric" className={field} />{err(errors.year?.message)}</label>
          <label>Volume / Part<input {...register("volume")} className={field} /></label>
          <label>Tags (comma between)<input {...register("tags")} className={field} /></label>
          <label>Note<textarea {...register("note")} rows={2} className={`${field} py-2`} /></label>
        </div>
      </details>
      {!book && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-sm text-muted">Where on this shelf?</legend>
          {([["end", "At the end"], ["start", "At the start"], ["after", "After book:"]] as const).map(([id, label]) => (
            <label key={id} className="flex min-h-12 items-center gap-2"><input type="radio" value={id} {...register("where")} className="size-5" />{label}</label>
          ))}
          {where === "after" && (
            <select {...register("afterBookId")} aria-label="After which book" className={field}>
              {!books.some((b) => b.id === afterId) && afterId && <option value={afterId}>The book you just added</option>}
              {books.map((b, i) => <option key={b.id} value={b.id}>{i + 1}. {b.title}</option>)}
            </select>
          )}
        </fieldset>
      )}
      {dup && (
        <div role="alert" className="rounded-card border border-accent bg-accent/20 p-3">
          <p>This book may already exist: <b lang={dup.hit.lang}>{dup.hit.title}</b></p>
          <p className="text-sm">{describeLocation(dup.hit.shelfId, dup.hit.index)}</p>
          <button type="button" onClick={() => save(dup.v, dup.next, true)} className="mt-2 min-h-12 rounded-card border border-ink px-4">Add anyway</button>
        </div>
      )}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-2 border-t border-line bg-surface p-4">
        <button type="submit" disabled={busy} className="min-h-12 flex-1 rounded-card bg-ink px-4 text-bg disabled:opacity-50">Save</button>
        {!book && <button type="button" disabled={busy} onClick={submit(true)} className="min-h-12 flex-1 rounded-card border border-ink px-4 disabled:opacity-50">Save &amp; add next</button>}
        <button type="button" onClick={() => { if (!isDirty || window.confirm("Discard unsaved changes?")) onDone(); }} className="min-h-12 rounded-card border border-line px-4">Cancel</button>
      </div>
    </form>
  );
}
