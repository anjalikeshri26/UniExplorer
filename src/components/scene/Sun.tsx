import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { coronaFragment, planeVertex, sunFragment, sunVertex } from "../../three/shaders/sun";
import { getGlowTexture } from "../../three/textures";
import { registry } from "../../three/sim";
import { BODY_MAP } from "../../data/bodies";
import { useExplorer } from "../../store/useExplorer";
import { BodyLabel } from "./BodyLabel";

const sun = BODY_MAP.sun;

export function Sun() {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const focus = useExplorer((s) => s.focus);
  const hover = useExplorer((s) => s.hover);

  const surface = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sunVertex,
        fragmentShader: sunFragment,
        uniforms: {
          uTime: { value: 0 },
          uTint: { value: new THREE.Color("#ffffff") },
          uTintMix: { value: 0 },
          uGain: { value: 1.45 },
        },
        toneMapped: false,
      }),
    [],
  );
  const corona = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: planeVertex,
        fragmentShader: coronaFragment,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useLayoutEffect(() => {
    if (group.current) registry.set("sun", group.current);
    return () => {
      registry.delete("sun");
    };
  }, []);

  useFrame(({ clock }, delta) => {
    surface.uniforms.uTime.value = clock.elapsedTime;
    corona.uniforms.uTime.value = clock.elapsedTime;
    if (mesh.current) mesh.current.rotation.y += delta * 0.02;
  });

  const r = sun.radius;
  return (
    <group ref={group}>
      <pointLight intensity={3.2} decay={0} color="#fff3e0" />
      <mesh
        ref={mesh}
        material={surface}
        onClick={(e) => {
          e.stopPropagation();
          focus("sun");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover("sun");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hover(null);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[r, 96, 48]} />
      </mesh>
      <Billboard>
        <mesh material={corona} renderOrder={2}>
          <planeGeometry args={[r * 5.2, r * 5.2]} />
        </mesh>
      </Billboard>
      <sprite scale={[r * 11, r * 11, 1]} renderOrder={1}>
        <spriteMaterial map={getGlowTexture("#ffab40", 1.2)} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.4} toneMapped={false} />
      </sprite>
      <sprite scale={[r * 34, r * 34, 1]} renderOrder={1}>
        <spriteMaterial map={getGlowTexture("#ff7a1a")} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.13} />
      </sprite>
      <BodyLabel body={sun} />
    </group>
  );
}
