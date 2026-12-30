import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { CelestialBody } from "../../data/types";
import { BODY_MAP } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";

const world = new THREE.Vector3();

/** Floating clickable name tag that fades with distance. */
export function BodyLabel({ body }: { body: CelestialBody }) {
  const anchor = useRef<THREE.Group>(null);
  const el = useRef<HTMLButtonElement>(null);
  const showLabels = useExplorer((s) => s.showLabels);
  const focus = useExplorer((s) => s.focus);
  const focusId = useExplorer((s) => s.focusId);
  const isFocused = focusId === body.id;

  // How far away the label is still shown.
  const range =
    body.category === "moon"
      ? (BODY_MAP[body.parent!]?.radius ?? 1) * 45
      : body.category === "small"
        ? 160
        : body.category === "region"
          ? 900
          : Infinity;

  useFrame(({ camera }) => {
    if (!anchor.current || !el.current) return;
    anchor.current.getWorldPosition(world);
    const d = world.distanceTo(camera.position);
    const fade = range === Infinity ? 1 : THREE.MathUtils.clamp((range - d) / (range * 0.3), 0, 1);
    const close = d < body.radius * 2.2 ? 0 : 1;
    const o = isFocused ? 0 : fade * close;
    el.current.style.opacity = String(o);
    el.current.style.pointerEvents = o > 0.2 ? "auto" : "none";
  });

  if (!showLabels) return null;
  const offset = body.category === "region" ? 0 : body.radius * 1.35 + 0.3;
  return (
    <group ref={anchor} position={[0, offset, 0]}>
      <Html center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <button
          ref={el}
          className={`body-label cat-${body.category}`}
          style={{ ["--accent" as string]: body.color }}
          onClick={() => focus(body.id)}
        >
          <span className="dot" />
          {body.name}
        </button>
      </Html>
    </group>
  );
}
