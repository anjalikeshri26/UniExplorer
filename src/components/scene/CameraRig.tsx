import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BODY_MAP } from "../../data/bodies";
import { registry } from "../../three/sim";
import { useExplorer } from "../../store/useExplorer";
import { whoosh } from "../../audio/ambient";

const OVERVIEW_POS = new THREE.Vector3(0, 150, 330);
const GALAXY_POS = new THREE.Vector3(0, 560, 900);
const ORIGIN = new THREE.Vector3();

interface Flight {
  fromPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  dir: THREE.Vector3;
  dist: number;
  t: number;
  duration: number;
  id: string | null; // null = fixed destination
  toPos?: THREE.Vector3;
  toTarget?: THREE.Vector3;
  kind: "fly" | "warp";
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const easeIn = (t: number) => t * t * t;

const tmpTarget = new THREE.Vector3();
const tmpPos = new THREE.Vector3();
const lastTarget = new THREE.Vector3();

function focusDistance(id: string) {
  const b = BODY_MAP[id];
  if (!b) return 10;
  return b.radius * (b.viewDistance ?? 5) + 0.5;
}

/**
 * Cinematic camera: smooth arcing flights to any object, then locks on and
 * follows it as it orbits while you freely rotate and zoom around it.
 */
export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const flight = useRef<Flight | null>(null);
  const following = useRef<string | null>(null);
  const pendingId = useRef<string | null>(null);

  const mode = useExplorer((s) => s.mode);
  const focusId = useExplorer((s) => s.focusId);
  const warping = useExplorer((s) => s.warping);

  const startFlight = (opts: Partial<Flight> & { kind?: Flight["kind"] }) => {
    const c = controls.current;
    if (!c) return;
    flight.current = {
      fromPos: camera.position.clone(),
      fromTarget: c.target.clone(),
      dir: new THREE.Vector3(),
      dist: 10,
      t: 0,
      duration: 2.5,
      id: null,
      kind: "fly",
      ...opts,
    };
    c.enabled = false;
  };

  // Galaxy ⇄ Solar System mode changes
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    following.current = null;
    pendingId.current = null;
    if (mode === "galaxy" || mode === "intro") {
      camera.position.set(0, 1900, 2900);
      c.target.set(0, 0, 0);
      camera.fov = 55;
      camera.updateProjectionMatrix();
      startFlight({ toPos: GALAXY_POS.clone(), toTarget: ORIGIN.clone(), duration: 3.5 });
    } else if (mode === "solar") {
      camera.position.set(0, 420, 1100);
      c.target.set(0, 0, 0);
      camera.fov = 55;
      camera.updateProjectionMatrix();
      const id = useExplorer.getState().focusId;
      if (id) pendingId.current = id;
      else startFlight({ toPos: OVERVIEW_POS.clone(), toTarget: ORIGIN.clone(), duration: 3.2 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Warp from the galaxy view into the Solar System
  useEffect(() => {
    if (!warping) return;
    const marker = registry.get("sun-marker");
    if (!marker) return;
    marker.getWorldPosition(tmpTarget);
    startFlight({ toPos: tmpTarget.clone(), toTarget: tmpTarget.clone(), duration: 2.2, kind: "warp" });
    whoosh(2.2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warping]);

  // Focus changes inside the Solar System
  useEffect(() => {
    if (mode !== "solar") return;
    if (focusId) {
      pendingId.current = focusId;
    } else {
      following.current = null;
      pendingId.current = null;
      startFlight({ toPos: OVERVIEW_POS.clone(), toTarget: ORIGIN.clone(), duration: 2.8 });
      whoosh(1.6);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const st = useExplorer.getState();

    // Start a pending flight once the target exists in the scene.
    if (pendingId.current) {
      const obj = registry.get(pendingId.current);
      if (obj) {
        const id = pendingId.current;
        pendingId.current = null;
        obj.getWorldPosition(tmpTarget);
        // Approach from the sunlit side, slightly above the orbital plane.
        const fromCam = camera.position.clone().sub(tmpTarget).normalize();
        const toSun = tmpTarget.lengthSq() > 1 ? tmpTarget.clone().negate().normalize() : fromCam.clone();
        const dir = fromCam.multiplyScalar(0.45).add(toSun.multiplyScalar(0.55)).add(new THREE.Vector3(0, 0.28, 0)).normalize();
        const travel = camera.position.distanceTo(tmpTarget);
        startFlight({
          id,
          dir,
          dist: focusDistance(id),
          duration: THREE.MathUtils.clamp(1.6 + Math.log10(travel + 1) * 0.75, 2, 5),
        });
        following.current = null;
        whoosh(1.8);
      }
    }

    const f = flight.current;
    if (f) {
      f.t = Math.min(1, f.t + delta / f.duration);
      let endTarget: THREE.Vector3;
      let endPos: THREE.Vector3;
      if (f.id) {
        registry.get(f.id)?.getWorldPosition(tmpTarget);
        endTarget = tmpTarget;
        endPos = tmpPos.copy(tmpTarget).addScaledVector(f.dir, f.dist);
      } else {
        endTarget = f.toTarget!;
        endPos = f.toPos!;
      }

      if (f.kind === "warp") {
        const p = easeIn(f.t);
        camera.position.lerpVectors(f.fromPos, endPos, p);
        c.target.lerpVectors(f.fromTarget, endTarget, Math.min(1, f.t * 2));
        camera.fov = 55 + p * 70;
        camera.updateProjectionMatrix();
      } else {
        const p = easeInOut(f.t);
        camera.position.lerpVectors(f.fromPos, endPos, p);
        // Arc over the scene on long trips.
        const arc = f.fromPos.distanceTo(endPos) * 0.18;
        camera.position.y += Math.sin(Math.PI * p) * arc;
        c.target.lerpVectors(f.fromTarget, endTarget, easeOut(Math.min(1, f.t * 1.4)));
      }

      if (f.t >= 1) {
        flight.current = null;
        c.enabled = true;
        if (f.kind === "warp") {
          st.finishWarp();
        } else if (f.id) {
          following.current = f.id;
          lastTarget.copy(endTarget);
        }
      }
    } else if (following.current) {
      // Ride along with the moving body.
      const obj = registry.get(following.current);
      if (obj) {
        obj.getWorldPosition(tmpTarget);
        const d = tmpTarget.clone().sub(lastTarget);
        camera.position.add(d);
        c.target.add(d);
        lastTarget.copy(tmpTarget);
      }
    }

    // Keep depth precision good at every scale.
    const dist = camera.position.distanceTo(c.target);
    const near = THREE.MathUtils.clamp(dist * 0.004, 0.01, 4);
    if (Math.abs(camera.near - near) / near > 0.2) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }

    const fid = following.current;
    c.minDistance = fid ? (BODY_MAP[fid]?.radius ?? 1) * (BODY_MAP[fid]?.category === "region" ? 0.5 : 1.25) : 2;
    c.maxDistance = st.mode === "solar" ? 3800 : 4000;
    c.autoRotate = st.mode !== "solar" && !flight.current;
    c.update();
    // Priority 0.5: run after every body has moved this frame (bodies use 0),
    // but before the post-processing composer renders (priority 1).
  }, 0.5);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      zoomSpeed={0.9}
      panSpeed={0.6}
      autoRotateSpeed={0.25}
    />
  );
}
