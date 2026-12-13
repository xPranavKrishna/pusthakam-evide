"use client";
import { useStore } from "@/lib/store";

// Small label above the found book (placed inside the 3D box)
export default function FoundLabel() {
  const label = useStore((s) => s.label);
  if (!label) return null;
  const left = Math.min(Math.max(label.x, 90), label.w - 90);
  return (
    <div aria-hidden className="pointer-events-none absolute z-10" style={{ left, top: label.y, transform: "translate(-50%, -100%)" }}>
      <div className="label-in" lang={label.lang}>
        <div className="max-w-44 truncate rounded-full border border-line bg-white px-3 py-1 text-sm font-medium text-ink shadow">{label.text}</div>
        <div className="mx-auto -mt-1 size-2 rotate-45 border-b border-r border-line bg-white" style={{ marginLeft: `calc(50% + ${label.x - left}px - 4px)` }} />
      </div>
    </div>
  );
}
