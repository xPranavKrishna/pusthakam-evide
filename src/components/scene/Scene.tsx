"use client";
import { Canvas } from "@react-three/fiber";
import CameraRig from "./CameraRig";
import ShelfModel from "./ShelfModel";

type Props = { selected: string | null; onSelect: (id: string) => void; onBackground?: () => void };

export default function Scene({ onBackground, ...props }: Props) {
  return (
    <Canvas onPointerMissed={onBackground} frameloop="demand" dpr={[1, 1.75]} camera={{ fov: 40 }} flat>
      <color attach="background" args={["#f2f2f2"]} />
      <ambientLight intensity={2} />
      <directionalLight position={[1, 2, 3]} intensity={1} />
      <CameraRig selected={props.selected} />
      <ShelfModel {...props} />
    </Canvas>
  );
}
