import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getGlowTexture } from "../../three/textures";

const tailVertex = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime;
uniform float uLen;
uniform float uSpread;
uniform float uSpeed;
uniform float uSize;
varying float vT;
void main(){
  float t = fract(aSeed.x + uTime * uSpeed);
  vT = t;
  vec3 p = vec3(aSeed.y * t * uSpread * uLen, aSeed.z * t * uSpread * uLen, -t * uLen);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = clamp((1.0 - t * 0.5) * uSize * 300.0 / -mv.z, 1.0, 28.0);
  gl_Position = projectionMatrix * mv;
}`;

const tailFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vT;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * pow(1.0 - vT, 1.6) * uOpacity;
  gl_FragColor = vec4(uColor * 1.6, a);
}`;

function makeTail(count: number, color: string, spread: number, speed: number, size: number) {
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = Math.random();
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    seeds[i * 3 + 1] = Math.cos(a) * r;
    seeds[i * 3 + 2] = Math.sin(a) * r;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
  const m = new THREE.ShaderMaterial({
    vertexShader: tailVertex,
    fragmentShader: tailFragment,
    uniforms: {
      uTime: { value: 0 },
      uLen: { value: 10 },
      uSpread: { value: spread },
      uSpeed: { value: speed },
      uSize: { value: size },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { g, m };
}

const world = new THREE.Vector3();
const SUN = new THREE.Vector3(0, 0, 0);

/**
 * Glowing coma and tail that always point away from the Sun and grow as the
 * object approaches it. Used for Halley's Comet and (smaller) the meteoroid.
 */
export function CometTail({ variant = "comet" }: { variant?: "comet" | "meteor" }) {
  const group = useRef<THREE.Group>(null);
  const coma = useRef<THREE.Sprite>(null);
  const isComet = variant === "comet";
  const ion = useMemo(() => makeTail(isComet ? 1600 : 300, isComet ? "#7fd8ff" : "#ffb347", isComet ? 0.06 : 0.08, isComet ? 0.25 : 0.9, isComet ? 0.22 : 0.12), [isComet]);
  const dust = useMemo(() => makeTail(isComet ? 2600 : 1, "#fff1d6", 0.22, 0.12, 0.14), [isComet]);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g || !g.parent) return;
    g.parent.getWorldPosition(world);
    const dist = world.length();
    g.lookAt(SUN);
    // +z faces the Sun; the tail is drawn along −z.
    const activity = isComet ? THREE.MathUtils.clamp(70 / Math.max(dist, 1), 0.15, 2.4) : 1;
    const len = isComet ? 6 + activity * 18 : 3.2;
    ion.m.uniforms.uTime.value = clock.elapsedTime;
    ion.m.uniforms.uLen.value = len;
    ion.m.uniforms.uOpacity.value = isComet ? Math.min(1, activity) : 1;
    dust.m.uniforms.uTime.value = clock.elapsedTime;
    dust.m.uniforms.uLen.value = len * 0.7;
    dust.m.uniforms.uOpacity.value = Math.min(0.8, activity * 0.6);
    if (coma.current) {
      const s = isComet ? 1.2 + activity * 2.2 : 0.9;
      coma.current.scale.set(s, s, 1);
    }
  });

  return (
    <group ref={group}>
      <points geometry={ion.g} material={ion.m} frustumCulled={false} />
      {isComet && (
        <group rotation-y={0.25}>
          <points geometry={dust.g} material={dust.m} frustumCulled={false} />
        </group>
      )}
      <sprite ref={coma}>
        <spriteMaterial
          map={getGlowTexture(isComet ? "#a8ecff" : "#ffb347")}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}
