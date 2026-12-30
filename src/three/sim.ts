import * as THREE from "three";
import type { CelestialBody } from "../data/types";

/**
 * Simulation clock kept outside React so it can tick every frame
 * without re-rendering components.
 */
export const sim = {
  days: 0,
  startDate: new Date(),
};

export const simDate = () =>
  new Date(sim.startDate.getTime() + sim.days * 86_400_000);

const DEG = Math.PI / 180;
const tmp = new THREE.Vector3();
const euler = new THREE.Euler();

/** Solve Kepler's equation M = E − e·sin(E) with Newton iterations. */
function eccentricAnomaly(M: number, e: number) {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 8; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

/**
 * Position of a body on its (possibly elliptical, inclined) orbit
 * relative to its parent, at simulated time `days`.
 */
export function orbitalPosition(
  body: CelestialBody,
  days: number,
  out = new THREE.Vector3(),
) {
  const a = body.orbitRadius ?? 0;
  const e = body.eccentricity ?? 0;
  const period = body.orbitPeriod ?? 1;
  const M = (body.phase ?? 0) + (2 * Math.PI * days) / period;
  return positionFromAnomaly(body, a, e, M, out);
}

export function positionFromAnomaly(
  body: CelestialBody,
  a: number,
  e: number,
  M: number,
  out = new THREE.Vector3(),
) {
  const Mn = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const E = eccentricAnomaly(Mn, e);
  const x = a * (Math.cos(E) - e);
  const z = a * Math.sqrt(1 - e * e) * Math.sin(E);
  tmp.set(x, 0, -z);
  euler.set((body.inclination ?? 0) * DEG, (body.periArg ?? 0) * DEG, 0, "YXZ");
  tmp.applyEuler(euler);
  return out.copy(tmp);
}

/** Sample the full orbit as a closed polyline (evenly in eccentric anomaly,
 *  so highly elliptical comet orbits stay smooth near the Sun). */
export function orbitPoints(body: CelestialBody, segments = 256) {
  const pts: THREE.Vector3[] = [];
  const a = body.orbitRadius ?? 0;
  const e = body.eccentricity ?? 0;
  euler.set((body.inclination ?? 0) * DEG, (body.periArg ?? 0) * DEG, 0, "YXZ");
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * Math.PI * 2;
    const x = a * (Math.cos(E) - e);
    const z = a * Math.sqrt(1 - e * e) * Math.sin(E);
    pts.push(new THREE.Vector3(x, 0, -z).applyEuler(euler));
  }
  return pts;
}

/** Scene-graph objects for each body, used by the camera to follow targets. */
export const registry = new Map<string, THREE.Object3D>();
