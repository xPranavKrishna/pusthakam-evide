"use client";
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { useStore } from "@/lib/store";

// Tells the page where a 3D point is on screen, so a normal HTML label can sit there
export default function LabelAnchor({ position, text, lang }: { position: [number, number, number]; text: string; lang: string }) {
  const point = useMemo(() => new Vector3(...position), [position[0], position[1], position[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const size = useThree((s) => s.size);

  useFrame(({ camera }) => {
    const v = point.clone().project(camera);
    const x = (v.x * 0.5 + 0.5) * size.width, y = (-v.y * 0.5 + 0.5) * size.height;
    const old = useStore.getState().label;
    if (!old || Math.abs(old.x - x) > 0.5 || Math.abs(old.y - y) > 0.5 || old.text !== text || old.w !== size.width)
      useStore.setState({ label: { x, y, w: size.width, text, lang } });
  });
  useEffect(() => () => useStore.setState({ label: null }), []);
  return null;
}
