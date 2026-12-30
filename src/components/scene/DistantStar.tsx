import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CelestialBody } from "../../data/types";
import { getGlowTexture, getStarSpikeTexture } from "../../three/textures";
import { sunFragment, sunVertex } from "../../three/shaders/sun";
import { registry } from "../../three/sim";
import { useExplorer } from "../../store/useExplorer";
import { BodyLabel } from "./BodyLabel";

/** A neighbouring star you can fly to: glowing core, halo and diffraction spikes. */
export function DistantStar({ body }: { body: CelestialBody }) {
  const group = useRef<THREE.Group>(null);
  const spikes = useRef<THREE.Sprite>(null);
  const focus = useExplorer((s) => s.focus);
  const hover = useExplorer((s) => s.hover);
  const surface = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sunVertex,
        fragmentShader: sunFragment,
        uniforms: {
          uTime: { value: Math.random() * 100 },
          uTint: { value: new THREE.Color(body.color) },
          uTintMix: { value: 0.85 },
          uGain: { value: 1.3 },
        },
        toneMapped: false,
      }),
    [body.color],
  );

  useLayoutEffect(() => {
    if (group.current) registry.set(body.id, group.current);
    return () => {
      registry.delete(body.id);
    };
  }, [body.id]);

  useFrame(({ clock }, delta) => {
    surface.uniforms.uTime.value += delta;
    if (spikes.current) spikes.current.material.rotation = Math.sin(clock.elapsedTime * 0.1) * 0.1;
  });

  const r = body.radius;
  return (
    <group ref={group} position={body.position}>
      <mesh
        material={surface}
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
        <sphereGeometry args={[r, 64, 32]} />
      </mesh>
      <sprite scale={[r * 9, r * 9, 1]}>
        <spriteMaterial map={getGlowTexture(body.color, 1.3)} blending={THREE.AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
      </sprite>
      <sprite ref={spikes} scale={[r * 22, r * 22, 1]}>
        <spriteMaterial map={getStarSpikeTexture()} color={body.color} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.45} />
      </sprite>
      <BodyLabel body={body} />
    </group>
  );
}

/** Invisible anchor for regions like the asteroid and Kuiper belts. */
export function RegionAnchor({ body }: { body: CelestialBody }) {
  const group = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (group.current) registry.set(body.id, group.current);
    return () => {
      registry.delete(body.id);
    };
  }, [body.id]);
  return (
    <group ref={group} position={body.position}>
      <BodyLabel body={body} />
    </group>
  );
}
