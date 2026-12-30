import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useExplorer } from "../../store/useExplorer";
import { Skybox } from "./Skybox";
import { Galaxy } from "./Galaxy";
import { SolarSystem } from "./SolarSystem";
import { CameraRig } from "./CameraRig";
import { TimeKeeper } from "./TimeKeeper";
import { Effects } from "./Effects";

export function Universe() {
  const mode = useExplorer((s) => s.mode);
  const loaded = useExplorer((s) => s.loaded);
  return (
    <Canvas
      className="universe-canvas"
      dpr={[1, 2]}
      camera={{ position: [0, 1900, 2900], fov: 55, near: 0.1, far: 20000 }}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      onPointerMissed={() => {
        /* clicking empty space keeps the current focus */
      }}
    >
      <color attach="background" args={["#010104"]} />
      <Suspense fallback={null}>
        <TimeKeeper />
        <Skybox />
        <Galaxy visible={mode !== "solar"} />
        {loaded && <SolarSystem visible={mode === "solar"} />}
        <CameraRig />
        <Effects />
      </Suspense>
    </Canvas>
  );
}
