import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CelestialBody } from "../../data/types";
import { moonsOf } from "../../data/bodies";
import { orbitalPosition, positionFromAnomaly, registry, sim } from "../../three/sim";
import { capStep, stepDays } from "../../three/time";
import { useExplorer } from "../../store/useExplorer";
import { BodyMesh } from "./BodyMesh";
import { OrbitLine } from "./OrbitLine";
import { BodyLabel } from "./BodyLabel";
import { CometTail } from "./CometTail";

/**
 * A body travelling on its Keplerian orbit around its parent.
 * Moons are rendered recursively inside their planet's moving group.
 */
export function OrbitingBody({ body }: { body: CelestialBody }) {
  const group = useRef<THREE.Group>(null);
  const anomaly = useRef((body.phase ?? 0) + (2 * Math.PI * sim.days) / (body.orbitPeriod ?? 1));
  const showOrbits = useExplorer((s) => s.showOrbits);
  const moons = moonsOf(body.id);

  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    orbitalPosition(body, sim.days, g.position);
    registry.set(body.id, g);
    return () => {
      registry.delete(body.id);
    };
  }, [body]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const days = stepDays(delta);
    const step = (2 * Math.PI * days) / (body.orbitPeriod ?? 1);
    // Moons whizz round very fast at high time speeds — keep them watchable.
    anomaly.current += body.category === "moon" ? capStep(step, delta, 1.2) : step;
    positionFromAnomaly(body, body.orbitRadius ?? 0, body.eccentricity ?? 0, anomaly.current, g.position);
  });

  return (
    <>
      {showOrbits && <OrbitLine body={body} />}
      <group ref={group}>
        <BodyMesh body={body} />
        {moons.map((m) => (
          <OrbitingBody key={m.id} body={m} />
        ))}
        {body.id === "halley" && <CometTail variant="comet" />}
        {body.id === "perseid" && <CometTail variant="meteor" />}
        <BodyLabel body={body} />
      </group>
    </>
  );
}
