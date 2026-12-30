import { useMemo } from "react";
import * as THREE from "three";
import { atmosphereFragment, atmosphereVertex } from "../../three/shaders/atmosphere";

export function Atmosphere({ radius, color, intensity }: { radius: number; color: string; intensity: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
          uSunPos: { value: new THREE.Vector3(0, 0, 0) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color, intensity],
  );
  return (
    <mesh material={mat} scale={1.07} renderOrder={3}>
      <sphereGeometry args={[radius, 64, 32]} />
    </mesh>
  );
}
