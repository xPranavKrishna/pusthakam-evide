import { useContext } from "react";
import { Fade } from "./fade";
import { Edges } from "@react-three/drei";

type Props = { p: [number, number, number]; s: [number, number, number]; color?: string; opacity?: number; edges?: boolean };

export default function Box({ p, s, color = "#ffffff", opacity = 1, edges }: Props) {
  const fade = useContext(Fade);
  const o = opacity * fade;
  return (
    <mesh position={p} raycast={() => null}>
      <boxGeometry args={s} />
      <meshStandardMaterial key={String(o < 1)} color={color} transparent={o < 1} opacity={o} depthWrite={o === 1} />
      {edges && fade === 1 && <Edges color="#8a8a8a" />}
    </mesh>
  );
}
