"use client";
import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import { MathUtils, PerspectiveCamera } from "three";
import { TOTAL, UNITS } from "@/lib/layout";

// covered = part of the screen height hidden by a bottom sheet (0 to 1)
export default function CameraRig({ selected, covered = 0 }: { selected: string | null; covered?: number }) {
  const ref = useRef<CameraControls>(null);
  const { width, height } = useThree((s) => s.size);
  const get = useThree((s) => s.get);

  useEffect(() => {
    const controls = ref.current;
    if (!controls) return;
    const t = Math.tan(MathUtils.degToRad((get().camera as PerspectiveCamera).fov) / 2);
    const aspect = width / height;
    const fit = (w: number, h: number) => Math.max(h / 2 / t, w / 2 / (t * aspect));
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [unitId, no] = selected?.split("-S") ?? [];
    const u = UNITS.find((x) => x.id === unitId);
    const front = TOTAL.d / 2;

    let x = 0, y = 0, d = fit(TOTAL.w, TOTAL.h) * 1.08;
    if (u) {
      const h = u.h / u.shelves;
      d = fit(u.w, h) * 1.15;
      x = u.x;
      y = u.y + u.h / 2 - (Number(no) - 0.5) * h - d * t * covered;
    }
    controls.setLookAt(x, y, front + d, x, y, front, animate);
    get().invalidate();
  }, [selected, covered, width, height, get]);

  const turn = MathUtils.degToRad(35);
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minAzimuthAngle={-turn}
      maxAzimuthAngle={turn}
      minPolarAngle={MathUtils.degToRad(70)}
      maxPolarAngle={MathUtils.degToRad(100)}
      minDistance={0.5}
      maxDistance={14}
      truckSpeed={0}
    />
  );
}
