import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { pointsFragment, pointsVertex } from "../../three/shaders/points";
import { stepDays } from "../../three/time";

function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
}

/** Thousands of tumbling rocks between Mars and Jupiter (one instanced draw call). */
export function AsteroidBelt({ count = 4500 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.75 + Math.random() * 0.5);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const tones = ["#6e6258", "#8a7d6f", "#5a5049", "#a39280", "#7b6a5c"];
    for (let i = 0; i < count; i++) {
      const r = 91 + gauss() * 9;
      const a = Math.random() * Math.PI * 2;
      o.position.set(Math.cos(a) * r, gauss() * 2.2, Math.sin(a) * r);
      o.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const s = 0.04 + Math.pow(Math.random(), 5) * 0.4;
      o.scale.set(s, s * (0.6 + Math.random() * 0.6), s * (0.7 + Math.random() * 0.5));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(tones[i % tones.length]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += (2 * Math.PI * stepDays(delta)) / 1600;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial roughness={1} metalness={0} flatShading />
      </instancedMesh>
    </group>
  );
}

/** A faint icy haze of particles beyond Neptune. */
export function KuiperBelt({ count = 9000 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const { g, m } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const tw = new Float32Array(count);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = 340 + gauss() * 40;
      const a = Math.random() * Math.PI * 2;
      pos.set([Math.cos(a) * r, gauss() * 18, Math.sin(a) * r], i * 3);
      c.set(Math.random() < 0.7 ? "#9fb7d9" : "#d9c3a8").multiplyScalar(0.35 + Math.random() * 0.35);
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.6 + Math.random() * 1.4;
      tw[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.setAttribute("aTwinkle", new THREE.BufferAttribute(tw, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uAttenuate: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { g: geo, m: mat };
  }, [count]);

  useFrame(({ clock }, delta) => {
    m.uniforms.uTime.value = clock.elapsedTime;
    if (group.current) group.current.rotation.y += (2 * Math.PI * stepDays(delta)) / 95000;
  });

  return (
    <group ref={group}>
      <points geometry={g} material={m} frustumCulled={false} />
    </group>
  );
}
