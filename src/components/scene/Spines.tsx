"use client";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import LabelAnchor from "./LabelAnchor";
import { Color, Object3D, type InstancedMesh } from "three";
import { spineTexture, textOn } from "@/lib/spineTexture";
import { UNITS } from "@/lib/layout";
import { useStore } from "@/lib/store";
import { go } from "@/lib/urlState";

const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const GREYS = ["#4a4a4a", "#6b6b6b", "#8c8c8c", "#2f2f2f", "#a8a8a8"];

// Real books of ONE shelf, left to right
export default function Spines({ shelfId }: { shelfId: string }) {
  const books = useStore((s) => s.shelves[shelfId]?.books);
  const bookId = useStore((s) => s.bookId);
  const fresh = useStore((s) => s.fresh);
  const invalidate = useThree((s) => s.invalidate);
  const ref = useRef<InstancedMesh>(null);

  const layout = useMemo(() => {
    const [unitId, no] = shelfId.split("-S");
    const u = UNITS.find((x) => x.id === unitId)!;
    const gap = u.h / u.shelves;
    const bottom = u.y + u.h / 2 - Number(no) * gap;
    const list = books ?? [];
    const widths = list.map((b) => 0.02 + (hash(b.id) % 31) / 1000);
    const scale = Math.min(1, (u.w - 0.08) / widths.reduce((a, w) => a + w + 0.003, 0));
    let x = u.x - u.w / 2 + 0.04;
    const items = [];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const w = widths[i] * scale;
      const h = Math.min(gap - 0.05, 0.18 + (hash(b.id) % 7) / 100);
      items.push({ id: b.id, title: b.title, x: x + w / 2, y: bottom + 0.012 + h / 2, w, h, c: GREYS[hash(b.id) % GREYS.length] });
      x += w + 0.003 * scale;
    }
    const tallest = items.reduce((m, s) => Math.max(m, s.h), 0);
    return { items, top: bottom + 0.012 + tallest + 0.012, min: u.x - u.w / 2, max: u.x + u.w / 2 };
  }, [books, shelfId]);
  const spines = layout.items;

  // one picture per title: made only for the open shelf, cleaned up when it changes
  const labels = useMemo(() => {
    const family = getComputedStyle(document.documentElement).fontFamily;
    return new Map(spines.map((s) => [s.id, spineTexture(s.title, s.w * 0.9, s.h * 0.94, s.id === bookId ? "#1a1a1a" : textOn(s.c), family)]));
  }, [spines, bookId]);
  useEffect(() => () => labels.forEach((t) => t.dispose()), [labels]);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new Object3D();
    spines.forEach((s, i) => {
      const hidden = s.id === bookId; // drawn separately in amber
      o.position.set(s.x, s.y, 0);
      o.scale.set(hidden ? 0 : s.w, hidden ? 0 : s.h, hidden ? 0 : 0.2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new Color(s.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere(); // needed for taps
    invalidate();
  }, [spines, bookId, invalidate]);

  if (!spines.length) return null;
  const found = spines.find((s) => s.id === bookId);
  const foundBook = books?.find((b) => b.id === bookId);
  return (
    <group>
      <instancedMesh
        key={spines.length}
        ref={ref}
        args={[undefined, undefined, spines.length]}
        onClick={(e) => {
          if (e.delta > 8 || e.instanceId === undefined) return;
          e.stopPropagation();
          go(shelfId, spines[e.instanceId].id);
        }}
      >
        <boxGeometry />
        <meshStandardMaterial />
      </instancedMesh>
      {spines.filter((s) => s.id !== bookId).map((s) => (
        <mesh key={s.id} position={[s.x, s.y, 0.1015]} raycast={() => null}>
          <planeGeometry args={[s.w * 0.96, s.h * 0.96]} />
          <meshBasicMaterial map={labels.get(s.id)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {found && (
        <>
        <mesh position={[found.x, found.y, 0.1715]} raycast={() => null}>
          <planeGeometry args={[found.w * 0.96, found.h * 0.96]} />
          <meshBasicMaterial map={labels.get(found.id)} transparent depthWrite={false} toneMapped={false} />
        </mesh>
        {foundBook && (
          <LabelAnchor position={[Math.min(Math.max(found.x, layout.min + 0.12), layout.max - 0.12), layout.top, 0.2]} text={foundBook.title} lang={foundBook.lang} />
        )}
        </>
      )}
      {found && (
        <mesh position={[found.x, found.y, 0.07]} scale={fresh === found.id ? [found.w * 1.4, found.h, 0.3] : [found.w, found.h, 0.2]}>
          <boxGeometry />
          <meshStandardMaterial color="#ffb800" emissive="#ffb800" emissiveIntensity={fresh === found.id ? 1.5 : 0.4} />
        </mesh>
      )}
    </group>
  );
}
