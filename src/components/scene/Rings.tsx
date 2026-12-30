import { useMemo } from "react";
import * as THREE from "three";
import type { RingSpec } from "../../data/types";
import { getRingTexture } from "../../three/textures";

/** Planetary rings with radial UVs so the band texture maps from inner to outer edge. */
export function Rings({ id, radius, spec }: { id: string; radius: number; spec: RingSpec }) {
  const geometry = useMemo(() => {
    const inner = spec.inner * radius;
    const outer = spec.outer * radius;
    const g = new THREE.RingGeometry(inner, outer, 180, 1);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    return g;
  }, [radius, spec]);

  const map = useMemo(() => getRingTexture(id, spec), [id, spec]);

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} renderOrder={4}>
      <meshStandardMaterial
        map={map}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={1}
        metalness={0}
        emissive="#2a2418"
        emissiveIntensity={0.25}
      />
    </mesh>
  );
}
