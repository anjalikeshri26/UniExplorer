import { BODIES } from "../data/bodies";
import { getPlanetTextures, getRingTexture } from "./textures";

/**
 * Generates every procedural texture up front, one per tick, so the
 * loading bar can move and entering the Solar System is instant.
 */
export function preloadTextures(onProgress: (p: number, label: string) => void) {
  const jobs = BODIES.filter((b) => b.texture);
  return new Promise<void>((resolve) => {
    let i = 0;
    const next = () => {
      if (i >= jobs.length) {
        onProgress(1, "Ready");
        resolve();
        return;
      }
      const b = jobs[i++];
      onProgress(i / jobs.length, `Forming ${b.name}`);
      getPlanetTextures(b.id, b.texture!, b.clouds);
      if (b.ring) getRingTexture(b.id, b.ring);
      setTimeout(next, 0);
    };
    setTimeout(next, 50);
  });
}
