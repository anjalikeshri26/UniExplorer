import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { pointsFragment, pointsVertex } from "../../three/shaders/points";

const POOL = 4;
const SEG = 36;

interface Streak {
  head: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  len: number;
  life: number;
  maxLife: number;
  color: THREE.Color;
  wait: number;
}

const camDir = new THREE.Vector3();
const point = new THREE.Vector3();
const COLORS = ["#ffe3a8", "#bfe6ff", "#ffd0f0", "#c8ffd6"];

/** Random shooting stars that streak past the camera wherever you are. */
export function Meteors() {
  const { geometry, material, streaks } = useMemo(() => {
    const N = POOL * SEG;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(N), 1));
    g.setAttribute("aTwinkle", new THREE.BufferAttribute(new Float32Array(N), 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uAttenuate: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const s: Streak[] = Array.from({ length: POOL }, (_, i) => ({
      head: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      speed: 0,
      len: 0,
      life: 0,
      maxLife: 0,
      color: new THREE.Color(),
      wait: 1 + i * 1.3 + Math.random() * 3,
    }));
    return { geometry: g, material: m, streaks: s };
  }, []);

  useFrame(({ camera }, delta) => {
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const col = geometry.attributes.aColor as THREE.BufferAttribute;
    const size = geometry.attributes.aSize as THREE.BufferAttribute;
    camera.getWorldDirection(camDir);

    streaks.forEach((st, si) => {
      if (st.life <= 0) {
        st.wait -= delta;
        if (st.wait <= 0) {
          // Spawn somewhere in front of the camera, moving across the view.
          const dist = 25 + Math.random() * 90;
          const off = new THREE.Vector3().randomDirection().multiplyScalar(dist * 0.6);
          st.head.copy(camera.position).addScaledVector(camDir, dist).add(off);
          st.dir.randomDirection().addScaledVector(camDir, -st.dir.dot(camDir)).normalize();
          st.speed = dist * (0.9 + Math.random() * 0.9);
          st.len = dist * (0.12 + Math.random() * 0.12);
          st.maxLife = st.life = 0.7 + Math.random() * 0.8;
          st.color.set(COLORS[Math.floor(Math.random() * COLORS.length)]);
          st.wait = 4 + Math.random() * 9;
        }
      } else {
        st.life -= delta;
        st.head.addScaledVector(st.dir, st.speed * delta);
      }
      const k = st.life > 0 ? Math.sin((1 - st.life / st.maxLife) * Math.PI) : 0;
      for (let j = 0; j < SEG; j++) {
        const t = j / (SEG - 1);
        const idx = si * SEG + j;
        const p = point.copy(st.head).addScaledVector(st.dir, -t * st.len);
        pos.setXYZ(idx, p.x, p.y, p.z);
        const b = k * Math.pow(1 - t, 1.5);
        col.setXYZ(idx, st.color.r * b, st.color.g * b, st.color.b * b);
        size.setX(idx, (j === 0 ? 3.2 : 2.2) * (1 - t * 0.7) * (st.len / 6 + 0.6) * 0.35);
      }
    });
    pos.needsUpdate = true;
    col.needsUpdate = true;
    size.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
