"use client";
import { useEffect, useRef } from "react";

type Props = { open: boolean; title: string; onClose: () => void; children: React.ReactNode };

// Native <dialog> gives focus trap and Esc for free.
export default function Sheet({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      aria-label={title}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-card border border-line bg-surface p-4 text-ink backdrop:bg-black/30 lg:left-auto lg:top-0 lg:h-dvh lg:max-h-dvh lg:w-[420px] lg:rounded-none"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <button onClick={onClose} className="min-h-12 rounded-card border border-line px-4">Close</button>
      </div>
      {children}
    </dialog>
  );
}
