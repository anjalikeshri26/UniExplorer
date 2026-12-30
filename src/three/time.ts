import { useExplorer } from "../store/useExplorer";

/** Simulated days that pass during a frame of `delta` real seconds. */
export function stepDays(delta: number) {
  const { paused, speed, mode } = useExplorer.getState();
  if (paused || mode !== "solar") return 0;
  return speed * Math.min(delta, 0.1);
}

/** Limit an angular step so very fast spins/orbits stay readable on screen. */
export function capStep(step: number, delta: number, maxRadPerSec: number) {
  const max = maxRadPerSec * Math.min(delta, 0.1);
  return Math.sign(step) * Math.min(Math.abs(step), max);
}
