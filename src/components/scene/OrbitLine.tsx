import { useMemo } from "react";
import { Line } from "@react-three/drei";
import type { CelestialBody } from "../../data/types";
import { orbitPoints } from "../../three/sim";
import { useExplorer } from "../../store/useExplorer";

export function OrbitLine({ body }: { body: CelestialBody }) {
  const pts = useMemo(() => orbitPoints(body, body.eccentricity && body.eccentricity > 0.3 ? 512 : 256), [body]);
  const focusId = useExplorer((s) => s.focusId);
  const hoveredId = useExplorer((s) => s.hoveredId);
  const active = focusId === body.id || hoveredId === body.id;
  const isMoon = body.category === "moon";
  return (
    <Line
      points={pts}
      color={body.color}
      lineWidth={active ? 1.8 : 1}
      transparent
      opacity={active ? 0.85 : isMoon ? 0.22 : 0.32}
      depthWrite={false}
      dashed={body.category === "small" || body.category === "dwarf"}
      dashSize={body.category === "small" ? 2 : 3}
      gapSize={1.5}
    />
  );
}
