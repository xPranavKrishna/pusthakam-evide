"use client";
import { useContext, useLayoutEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Color, Object3D, type InstancedMesh } from "three";
import { TOTAL, UNITS, WINDOW, type Unit } from "@/lib/layout";
import Box from "./Box";
import Door from "./Door";
import Spines from "./Spines";
import { Fade } from "./fade";

const COLORS = ["#7a2e25", "#2f5d46", "#27476e", "#c98a2e", "#3b3b3b", "#b9a888", "#b4524a", "#4a8a8c"];
const D = TOTAL.d;
const levels = (u: Unit) => Array.from({ length: u.shelves }, (_, i) => {
  const h = u.h / u.shelves;
  return { no: i + 1, id: `${u.id}-S${i + 1}`, h, bottom: u.y + u.h / 2 - (i + 1) * h };
});

// Decoration only. Top compartments keep the upper level empty, like the photo.
const DECOR = UNITS.flatMap((u) => levels(u).filter((l) => !(u.id[0] === "T" && l.no === 1)).flatMap((l) => {
  const out: { level: string; unit: string; x: number; y: number; w: number; h: number; c: string }[] = [];
  let x = u.x - u.w / 2 + 0.05;
  for (let i = 0; x < u.x + u.w / 2 - 0.1; i++) {
    const r = Math.abs(Math.sin((i + 1) * 12.9 + l.bottom * 78.2 + u.x * 37.7));
    const w = 0.02 + r * 0.025;
    const h = Math.min(l.h - 0.06, 0.18 + ((r * 7) % 1) * 0.07);
    out.push({ level: l.id, unit: u.id, x: x + w / 2, y: l.bottom + 0.012 + h / 2, w, h, c: COLORS[Math.floor(r * 97) % COLORS.length] });
    x += w + 0.004;
  }
  return out;
}));

function Books({ unit, skip }: { unit: string; skip: string | null }) {
  const fade = useContext(Fade);
  const books = DECOR.filter((b) => b.unit === unit && b.level !== skip);
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return; // a unit with no books (TC) has no mesh
    const o = new Object3D();
    books.forEach((b, i) => {
      o.position.set(b.x, b.y, 0);
      o.scale.set(b.w, b.h, 0.2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new Color(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    invalidate();
  }, [books, invalidate]);
  if (!books.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, books.length]} raycast={() => null}>
      <boxGeometry />
      <meshStandardMaterial key={String(fade < 1)} transparent={fade < 1} opacity={fade} depthWrite={fade === 1} />
    </instancedMesh>
  );
}

function Award({ x, tusks }: { x: number; tusks?: boolean }) {
  const fade = useContext(Fade);
  return (
    <group position={[x, 0.82, 0.05]}>
      {[["#5a2d1e", 0.13, 0], ["#e6c04a", 0.1, 0.012]].map(([c, r, z]) => (
        <mesh key={c} position={[0, 0, z as number]} rotation={[Math.PI / 2, 0, 0]} scale={[tusks ? 0.8 : 1, 1, 1.2]}>
          <cylinderGeometry args={[r as number, r as number, 0.02, 32]} />
          <meshStandardMaterial key={String(fade < 1)} color={c as string} transparent={fade < 1} opacity={fade} />
        </mesh>
      ))}
      {tusks && [-1, 1].map((k) => (
        <mesh key={k} position={[0, -0.01, 0]} rotation={[0, 0, k === 1 ? -1.1 : Math.PI - 0.9]}>
          <torusGeometry args={[0.14, 0.015, 8, 24, 2]} />
          <meshStandardMaterial key={String(fade < 1)} color="#e8dcc0" transparent={fade < 1} opacity={fade} />
        </mesh>
      ))}
      <Box p={[0, -0.18, 0]} s={[0.24, 0.05, 0.08]} color="#3a1f14" />
    </group>
  );
}

export default function ShelfModel({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const rest = selected ? 0.12 : 1; // everything that is not the chosen unit
  return (
    <group>
      {UNITS.map((u) => (
        <Fade.Provider key={u.id} value={selected?.startsWith(`${u.id}-`) ? 1 : rest}>
        <group>
          <Books unit={u.id} skip={selected} />
          <Box p={[u.x, u.y, -D / 2]} s={[u.w, u.h, 0.01]} color="#eeeeee" />
          {[-1, 1].map((k) => <Box key={`s${k}`} p={[u.x + k * (u.w / 2 - 0.015), u.y, 0]} s={[0.03, u.h, D]} edges />)}
          {[-1, 1].map((k) => <Box key={`t${k}`} p={[u.x, u.y + k * (u.h / 2 - 0.012), 0]} s={[u.w, 0.024, D]} edges />)}
          {levels(u).map((l) => (
            <group key={l.id}>
              <Box p={[u.x, l.bottom, 0]} s={[u.w - 0.04, 0.022, D - 0.03]} edges />
              <mesh position={[u.x, l.bottom + l.h / 2, D / 2 + 0.05]} // the open shelf still "catches" taps (empty handler, no stopPropagation), so spines behind it work and a tap inside it does not count as "tapped the wall"
              onClick={selected === l.id ? () => {} : (e) => { if (e.delta > 8) return; e.stopPropagation(); onSelect(l.id); }}>
                <planeGeometry args={[u.w, l.h]} />
                <meshBasicMaterial color="#ffb800" transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          ))}
          {u.id[0] !== "T" && ([1, -1] as const).map((side) => (
            <Door key={side} side={side} x={u.x - (side * u.w) / 2} y={u.y} z={D / 2 + 0.012} w={u.w / 2} h={u.h} open={!!selected?.startsWith(u.id)} />
          ))}
          {u.id[0] === "T" && <Box p={[u.x, u.y, D / 2]} s={[u.w - 0.06, u.h - 0.05, 0.004]} color="#cfe3ea" opacity={0.12} />}
        </group>
        </Fade.Provider>
      ))}
      {selected && <Spines shelfId={selected} />}
      <Fade.Provider value={selected?.startsWith("TC") ? 1 : rest}>
      <Award x={-0.28} />
      <Box p={[0, 0.82, 0.05]} s={[0.22, 0.34, 0.03]} color="#a8622f" />
      <Box p={[0, 0.81, 0.07]} s={[0.15, 0.24, 0.01]} color="#2a2a2a" />
      <Award x={0.28} tusks />
      <Box p={[WINDOW.x, WINDOW.y, -D / 2]} s={[WINDOW.w, WINDOW.h, 0.02]} color="#e9e7e2" />
      {Array.from({ length: 18 }, (_, i) => (
        <Box key={i} p={[0, 0.54 - i * 0.065, -D / 2 + 0.03]} s={[1.3, 0.065, 0.01]} color={i % 2 ? "#c9ad98" : "#8a6a48"} />
      ))}
      </Fade.Provider>
    </group>
  );
}
