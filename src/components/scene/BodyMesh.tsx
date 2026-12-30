import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CelestialBody } from "../../data/types";
import { getPlanetTextures } from "../../three/textures";
import { capStep, stepDays } from "../../three/time";
import { useExplorer } from "../../store/useExplorer";
import { Atmosphere } from "./Atmosphere";
import { Rings } from "./Rings";

const DEG = Math.PI / 180;

/** The visible sphere of a planet, moon or small body, with clouds, rings and atmosphere. */
export function BodyMesh({ body }: { body: CelestialBody }) {
  const spin = useRef<THREE.Mesh>(null);
  const clouds = useRef<THREE.Mesh>(null);
  const focus = useExplorer((s) => s.focus);
  const hover = useExplorer((s) => s.hover);

  const tex = useMemo(
    () => (body.texture ? getPlanetTextures(body.id, body.texture, body.clouds) : null),
    [body],
  );

  // Irregular shapes for tiny bodies (asteroids, comet nucleus, Phobos…).
  const geometry = useMemo(() => {
    const seg = body.radius > 2 ? 128 : body.radius > 0.6 ? 96 : 48;
    const g = new THREE.SphereGeometry(body.radius, seg, seg / 2);
    if (body.category === "small" || body.id === "phobos" || body.id === "deimos") {
      const p = g.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const n = v.clone().normalize();
        const k =
          1 +
          0.18 * Math.sin(n.x * 3.1 + body.radius * 10) * Math.cos(n.y * 2.3) +
          0.1 * Math.sin(n.z * 5.7 + n.x * 2.1);
        v.multiplyScalar(k);
        if (body.id === "halley") v.x *= 1.6;
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
    }
    return g;
  }, [body]);

  useFrame((_, delta) => {
    const days = stepDays(delta);
    if (spin.current && body.rotationPeriod) {
      const step = (2 * Math.PI * days * 24) / body.rotationPeriod;
      spin.current.rotation.y += capStep(step, delta, 0.9);
    }
    if (clouds.current) clouds.current.rotation.y += delta * 0.012;
  });

  return (
    <group rotation-z={(body.tilt ?? 0) * DEG}>
      <mesh
        ref={spin}
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation();
          focus(body.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover(body.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hover(null);
          document.body.style.cursor = "";
        }}
      >
        <meshStandardMaterial
          map={tex?.map}
          color={tex ? "#ffffff" : body.color}
          roughness={tex?.roughness ? 1 : 0.92}
          roughnessMap={tex?.roughness}
          metalness={0}
          emissive={body.color}
          emissiveIntensity={0.015}
        />
      </mesh>
      {tex?.clouds && (
        <mesh ref={clouds} scale={1.018}>
          <sphereGeometry args={[body.radius, 96, 48]} />
          <meshStandardMaterial map={tex.clouds} transparent depthWrite={false} roughness={1} />
        </mesh>
      )}
      {body.ring && <Rings id={body.id} radius={body.radius} spec={body.ring} />}
      {body.atmosphere && (
        <Atmosphere radius={body.radius} color={body.atmosphere.color} intensity={body.atmosphere.intensity} />
      )}
    </group>
  );
}
