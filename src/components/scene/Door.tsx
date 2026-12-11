"use client";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import Box from "./Box";

// side 1 = hinge on the left, -1 = hinge on the right
export default function Door({ x, y, z, w, h, side, open }: { x: number; y: number; z: number; w: number; h: number; side: 1 | -1; open: boolean }) {
  const ref = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [open, invalidate]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const goal = open ? -side * 1.9 : 0;
    if (Math.abs(g.rotation.y - goal) < 0.002) return;
    g.rotation.y = MathUtils.damp(g.rotation.y, goal, 8, Math.min(dt, 0.05));
    invalidate();
  });
  const cx = (side * w) / 2;
  return (
    <group ref={ref} position={[x, y, z]}>
      {[-1, 1].map((k) => <Box key={`v${k}`} p={[cx + k * (w / 2 - 0.02), 0, 0]} s={[0.04, h, 0.02]} />)}
      {[-1, 1].map((k) => <Box key={`h${k}`} p={[cx, k * (h / 2 - 0.02), 0]} s={[w - 0.08, 0.04, 0.02]} />)}
      <Box p={[cx, 0, 0]} s={[w - 0.08, h - 0.08, 0.004]} color="#cfe3ea" opacity={0.15} />
      <Box p={[side * (w - 0.035), 0, 0.025]} s={[0.012, 0.14, 0.02]} color="#9a9a9a" />
    </group>
  );
}
