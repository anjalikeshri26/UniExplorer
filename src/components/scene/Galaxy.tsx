import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { pointsFragment, pointsVertex } from "../../three/shaders/points";
import { getGlowTexture } from "../../three/textures";
import { registry } from "../../three/sim";
import { useExplorer } from "../../store/useExplorer";

const R = 600;
const ARMS = 4;
const TWIST = 2.6;
export const SUN_IN_GALAXY = (() => {
  const r = R * 0.52;
  const theta = (1 * Math.PI * 2) / ARMS + Math.log(r / 40) * TWIST * 0.38 + 0.18;
  return new THREE.Vector3(Math.cos(theta) * r, 2, Math.sin(theta) * r);
})();

function gauss() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
}

/** A procedural barred-spiral Milky Way of 90,000 glowing particles. */
export function Galaxy({ visible }: { visible: boolean }) {
  const group = useRef<THREE.Group>(null);
  const marker = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Sprite>(null);
  const warpToSolar = useExplorer((s) => s.warpToSolar);
  const mode = useExplorer((s) => s.mode);

  const { geometry, material } = useMemo(() => {
    const N = 90000;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const tw = new Float32Array(N);
    const core = new THREE.Color("#ffd9a0");
    const arm = new THREE.Color("#a8c2ff");
    const pink = new THREE.Color("#ff7aa8");
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      let x: number, y: number, z: number;
      const kind = Math.random();
      if (kind < 0.16) {
        // Central bulge + bar
        const bar = Math.random() < 0.5;
        const rr = Math.pow(Math.random(), 1.6) * R * 0.22;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * rr * (bar ? 1.9 : 1);
        z = Math.sin(a) * rr * (bar ? 0.55 : 1);
        y = gauss() * R * 0.05 * (1 - rr / (R * 0.3));
        const rot = 0.45;
        const nx = x * Math.cos(rot) - z * Math.sin(rot);
        z = x * Math.sin(rot) + z * Math.cos(rot);
        x = nx;
        c.copy(core).multiplyScalar(0.7 + Math.random() * 0.6);
        size[i] = 2 + Math.random() * 3;
      } else {
        const r = 40 + Math.pow(Math.random(), 0.9) * (R - 40);
        const armIdx = Math.floor(Math.random() * ARMS);
        const major = armIdx % 2 === 0;
        const theta = (armIdx * Math.PI * 2) / ARMS + Math.log(r / 40) * TWIST * 0.38;
        const spread = (major ? 0.16 : 0.26) * (0.4 + r / R) * gauss() * 1.6;
        const a = theta + spread;
        const jitter = gauss() * 14;
        x = Math.cos(a) * r + jitter;
        z = Math.sin(a) * r + gauss() * 14;
        y = gauss() * (14 - (r / R) * 8);
        const t = Math.min(1, r / (R * 0.6));
        c.copy(core).lerp(arm, t);
        if (Math.random() < 0.025) c.copy(pink);
        c.multiplyScalar(0.5 + Math.random() * 0.6);
        size[i] = 1.2 + Math.pow(Math.random(), 3) * 4;
      }
      pos.set([x, y, z], i * 3);
      col.set([c.r, c.g, c.b], i * 3);
      tw[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aTwinkle", new THREE.BufferAttribute(tw, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1.4 }, uAttenuate: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, []);

  useLayoutEffect(() => {
    if (marker.current) registry.set("sun-marker", marker.current);
    return () => {
      registry.delete("sun-marker");
    };
  }, []);

  useFrame(({ clock }, delta) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    if (group.current) group.current.rotation.y += delta * 0.012;
    if (pulse.current) {
      const s = 26 + Math.sin(clock.elapsedTime * 3) * 8;
      pulse.current.scale.set(s, s, 1);
    }
  });

  return (
    <group ref={group} visible={visible}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <sprite scale={[520, 520, 1]}>
        <spriteMaterial map={getGlowTexture("#ffcf8a", 1.6)} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.55} />
      </sprite>
      <sprite scale={[1500, 1500, 1]}>
        <spriteMaterial map={getGlowTexture("#7a8cff")} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.12} />
      </sprite>
      <group ref={marker} position={SUN_IN_GALAXY}>
        <sprite ref={pulse}>
          <spriteMaterial map={getGlowTexture("#7fe3ff", 0.6)} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
        </sprite>
        {visible && mode !== "intro" && (
          <Html center position={[0, 22, 0]} zIndexRange={[20, 0]}>
            <button className="galaxy-marker" onClick={warpToSolar}>
              <span className="pulse-dot" />
              <span>
                <strong>You are here</strong>
                <em>Solar System · Orion Spur — click to travel</em>
              </span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}
