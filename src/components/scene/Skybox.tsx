import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { skyFragment, skyVertex } from "../../three/shaders/sky";
import { pointsFragment, pointsVertex } from "../../three/shaders/points";
import { useExplorer } from "../../store/useExplorer";

const STAR_COLORS = ["#9bb0ff", "#aabfff", "#cad7ff", "#f8f7ff", "#fff4ea", "#ffd2a1", "#ffcc6f", "#ff9d6f"];

/**
 * Infinite background: a Milky Way band painted on a huge sphere plus
 * thousands of twinkling stars. It follows the camera so it never gets closer.
 */
export function Skybox() {
  const group = useRef<THREE.Group>(null);
  const mode = useExplorer((s) => s.mode);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: { uIntensity: { value: 1 } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  const stars = useMemo(() => {
    const N = 14000;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const tw = new Float32Array(N);
    const gNormal = new THREE.Vector3(0, 0.5, 0.866).normalize();
    const c = new THREE.Color();
    const v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      // Concentrate ~45% of stars towards the galactic plane.
      v.randomDirection();
      if (Math.random() < 0.45) {
        const d = v.dot(gNormal);
        v.addScaledVector(gNormal, -d * 0.85).normalize();
      }
      v.multiplyScalar(4200);
      pos.set([v.x, v.y, v.z], i * 3);
      c.set(STAR_COLORS[Math.floor(Math.pow(Math.random(), 0.8) * STAR_COLORS.length)]);
      const bright = 0.5 + Math.random() * 0.6;
      col.set([c.r * bright, c.g * bright, c.b * bright], i * 3);
      size[i] = Math.random() < 0.015 ? 5 + Math.random() * 4 : 1.2 + Math.pow(Math.random(), 4) * 3.5;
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
      uniforms: { uTime: { value: 0 }, uScale: { value: window.devicePixelRatio }, uAttenuate: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { g, m };
  }, []);

  useFrame(({ camera, clock }) => {
    group.current?.position.copy(camera.position);
    stars.m.uniforms.uTime.value = clock.elapsedTime;
    const target = mode === "solar" ? 1 : 0.12;
    const u = skyMat.uniforms.uIntensity;
    u.value += (target - u.value) * 0.04;
  });

  return (
    <group ref={group} renderOrder={-10}>
      <mesh material={skyMat} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[4600, 64, 32]} />
      </mesh>
      <points geometry={stars.g} material={stars.m} frustumCulled={false} renderOrder={-9} />
    </group>
  );
}
