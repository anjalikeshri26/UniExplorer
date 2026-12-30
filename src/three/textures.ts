import * as THREE from "three";
import { createNoise3D, type NoiseFunction3D } from "simplex-noise";
import type { RingSpec, TextureSpec } from "../data/types";

/* ───────────── helpers ───────────── */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGBA = [number, number, number, number];

export function hexToRgba(hex: string): RGBA {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return [r, g, b, a];
}

function samplePalette(pal: RGBA[], t: number): RGBA {
  const x = Math.min(0.9999, Math.max(0, t)) * (pal.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = pal[i];
  const b = pal[i + 1] ?? a;
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
    a[3] + (b[3] - a[3]) * f,
  ];
}

function fbm(n: NoiseFunction3D, x: number, y: number, z: number, oct = 5) {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * n(x * freq, y * freq, z * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum; // ≈ −1..1
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/* ───────────── planet surfaces ───────────── */

export interface PlanetTextures {
  map: THREE.Texture;
  roughness?: THREE.Texture;
  clouds?: THREE.Texture;
}

const cache = new Map<string, PlanetTextures>();

export function getPlanetTextures(id: string, spec: TextureSpec, withClouds = false): PlanetTextures {
  const hit = cache.get(id);
  if (hit) return hit;

  const W = spec.resolution ?? 512;
  const H = W / 2;
  const rand = mulberry32(spec.seed);
  const noise = createNoise3D(rand);
  const noise2 = createNoise3D(rand);
  const pal = spec.palette.map(hexToRgba);
  const turb = spec.turbulence ?? 0.5;

  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const d = img.data;

  const isEarth = spec.kind === "earth";
  const rough = isEarth ? makeCanvas(W, H) : null;
  const roughImg = rough ? rough.getContext("2d")!.createImageData(W, H) : null;

  for (let y = 0; y < H; y++) {
    const lat = (0.5 - y / H) * Math.PI; // +π/2 north .. −π/2 south
    const cl = Math.cos(lat);
    const sy = Math.sin(lat);
    const latDeg = (lat * 180) / Math.PI;
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2;
      const px = cl * Math.cos(lon);
      const pz = cl * Math.sin(lon);
      const py = sy;
      let c: RGBA = [0, 0, 0, 1];
      let r = 0.9;

      switch (spec.kind) {
        case "earth": {
          const h = fbm(noise, px * 1.7, py * 1.7, pz * 1.7, 6) + 0.12 * fbm(noise2, px * 6, py * 6, pz * 6, 3);
          const ice = Math.abs(latDeg) + fbm(noise2, px * 4, py * 4, pz * 4, 3) * 14;
          if (h < 0.04) {
            const depth = smooth(-0.5, 0.04, h);
            c = samplePalette([pal[0], pal[1], hexToRgba("#2c7fc0")], depth);
            r = 0.25;
          } else {
            const dry = smooth(-0.2, 0.5, fbm(noise2, px * 2.5, py * 2.5, pz * 2.5, 4) + (1 - Math.abs(Math.abs(latDeg) - 25) / 25) * 0.35);
            const green = samplePalette([hexToRgba("#1f4d22"), pal[2], hexToRgba("#6d8a3c")], smooth(0.04, 0.5, h));
            const desert = samplePalette([pal[3], hexToRgba("#d2b27a")], h);
            c = mixRGBA(green, desert, dry * 0.85);
            if (h > 0.45) c = mixRGBA(c, hexToRgba("#7a6f62"), smooth(0.45, 0.6, h));
            r = 0.95;
          }
          if (ice > 72) {
            c = mixRGBA(c, pal[4], smooth(72, 78, ice));
            r = 0.7;
          }
          break;
        }
        case "mars": {
          const h = fbm(noise, px * 2, py * 2, pz * 2, 6);
          const dark = smooth(0.1, 0.45, fbm(noise2, px * 1.3, py * 1.3, pz * 1.3, 4));
          c = samplePalette(pal, 0.55 + h * 0.5);
          c = mixRGBA(c, pal[1], dark * 0.6);
          const cap = Math.abs(latDeg) + fbm(noise2, px * 5, py * 5, pz * 5, 3) * 8;
          if (cap > 78) c = mixRGBA(c, hexToRgba("#f4f1ec"), smooth(78, 83, cap));
          break;
        }
        case "rocky":
        case "moon": {
          const h = fbm(noise, px * 2.5, py * 2.5, pz * 2.5, 6);
          const maria = spec.kind === "moon" ? smooth(0.15, 0.35, fbm(noise2, px * 1.2, py * 1.2, pz * 1.2, 3)) : 0;
          c = samplePalette(pal, 0.55 + h * 0.6);
          c = mixRGBA(c, pal[0], maria * 0.55);
          break;
        }
        case "venus": {
          const w = fbm(noise2, px * 2, py * 2, pz * 2, 3) * turb;
          const v = fbm(noise, px * 1.5 + w, py * 5 + w, pz * 1.5 + w, 5);
          c = samplePalette(pal, 0.5 + v * 0.8);
          break;
        }
        case "gas":
        case "ice": {
          const bands = spec.bands ?? 10;
          const warp = fbm(noise, px * 2.2, py * 6, pz * 2.2, 5) * turb;
          const t = py * bands + warp * 1.1;
          const stripe = 0.5 + 0.5 * Math.sin(t * Math.PI);
          const detail = fbm(noise2, px * 8, py * 30, pz * 8, 3) * 0.12;
          c = samplePalette(pal, stripe * 0.85 + detail + 0.05);
          if (spec.kind === "ice") {
            c = mixRGBA(c, pal[Math.floor(pal.length / 2)], 0.35);
          }
          break;
        }
        case "icy-moon": {
          const h = fbm(noise, px * 2, py * 2, pz * 2, 5);
          c = samplePalette(pal, 0.65 + h * 0.5 * turb);
          const ridge = 1 - Math.abs(noise2(px * 5, py * 5, pz * 5));
          const ridge2 = 1 - Math.abs(noise2(px * 11 + 3, py * 11, pz * 11));
          const lines = smooth(0.93, 0.99, ridge) + smooth(0.95, 0.995, ridge2) * 0.7;
          c = mixRGBA(c, pal[1], Math.min(1, lines) * 0.7);
          break;
        }
        case "volcanic": {
          const h = fbm(noise, px * 2.4, py * 2.4, pz * 2.4, 5);
          c = samplePalette(pal, 0.6 + h * 0.6);
          const spot = fbm(noise2, px * 7, py * 7, pz * 7, 2);
          if (spot > 0.38) c = mixRGBA(c, hexToRgba("#2a1406"), smooth(0.38, 0.5, spot));
          if (spot < -0.42) c = mixRGBA(c, hexToRgba("#d0521e"), smooth(-0.42, -0.55, spot));
          break;
        }
      }

      if (spec.storm) {
        const s = spec.storm;
        const dLat = (latDeg - s.lat) / (s.size * 90);
        let dLon = (lon * 180) / Math.PI - s.lon;
        dLon = ((dLon + 540) % 360) - 180;
        const dl = dLon / (s.size * 180);
        const dist = Math.sqrt(dLat * dLat + dl * dl);
        if (dist < 1.3) {
          const k = 1 - smooth(0.55, 1.15, dist);
          const swirl = 0.5 + 0.5 * Math.sin(dist * 18 + Math.atan2(dLat, dl) * 2);
          c = mixRGBA(c, mixRGBA(hexToRgba(s.color), c, swirl * 0.35), k);
        }
      }

      const i = (y * W + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
      if (roughImg) {
        const v = Math.round(r * 255);
        roughImg.data[i] = v;
        roughImg.data[i + 1] = v;
        roughImg.data[i + 2] = v;
        roughImg.data[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  if (spec.craters) drawCraters(ctx, W, H, spec.craters, rand);

  const result: PlanetTextures = { map: toTexture(canvas) };
  if (rough && roughImg) {
    rough.getContext("2d")!.putImageData(roughImg, 0, 0);
    result.roughness = toTexture(rough, false);
  }
  if (withClouds) result.clouds = makeClouds(spec.seed + 7, W);
  cache.set(id, result);
  return result;
}

function mixRGBA(a: RGBA, b: RGBA, t: number): RGBA {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 1];
}

function drawCraters(ctx: CanvasRenderingContext2D, W: number, H: number, n: number, rand: () => number) {
  for (let i = 0; i < n; i++) {
    const y = H * (0.08 + rand() * 0.84);
    const x = rand() * W;
    const r = Math.pow(rand(), 3) * W * 0.035 + 1.5;
    const stretch = 1 / Math.max(0.25, Math.cos((0.5 - y / H) * Math.PI));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(stretch, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, "rgba(0,0,0,0.35)");
    g.addColorStop(0.7, "rgba(0,0,0,0.18)");
    g.addColorStop(0.85, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function makeClouds(seed: number, W: number) {
  const H = W / 2;
  const noise = createNoise3D(mulberry32(seed));
  const c = makeCanvas(W, H);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const lat = (0.5 - y / H) * Math.PI;
    const cl = Math.cos(lat);
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2;
      const px = cl * Math.cos(lon);
      const pz = cl * Math.sin(lon);
      const py = Math.sin(lat);
      const w = fbm(noise, px * 1.5, py * 3, pz * 1.5, 2) * 0.8;
      const v = fbm(noise, px * 3 + w, py * 5 + w, pz * 3 + w, 6);
      const a = smooth(0.02, 0.4, v);
      const i = (y * W + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 235);
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTexture(c);
}

/* ───────────── rings ───────────── */

export function getRingTexture(id: string, spec: RingSpec) {
  const key = `ring-${id}`;
  const hit = cache.get(key);
  if (hit) return hit.map;
  const W = 1024;
  const c = makeCanvas(W, 4);
  const ctx = c.getContext("2d")!;
  const noise = createNoise3D(mulberry32(id.length * 97));
  const pal = spec.colors.map(hexToRgba);
  const img = ctx.createImageData(W, 4);
  for (let x = 0; x < W; x++) {
    const t = x / W;
    const base = samplePalette(pal, t);
    const fine = 0.75 + 0.25 * noise(t * 90, 0, 0) + 0.15 * noise(t * 400, 1, 0);
    const edge = smooth(0, 0.03, t) * (1 - smooth(0.96, 1, t));
    for (let y = 0; y < 4; y++) {
      const i = (y * W + x) * 4;
      img.data[i] = base[0] * fine;
      img.data[i + 1] = base[1] * fine;
      img.data[i + 2] = base[2] * fine;
      img.data[i + 3] = Math.max(0, Math.min(255, base[3] * fine * edge * spec.opacity * 255));
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = toTexture(c);
  cache.set(key, { map: tex });
  return tex;
}

/* ───────────── glows ───────────── */

const glowCache = new Map<string, THREE.Texture>();

/** Soft radial gradient used for stars, the Sun's corona and comet comas. */
export function getGlowTexture(color = "#ffffff", falloff = 1) {
  const key = `${color}-${falloff}`;
  const hit = glowCache.get(key);
  if (hit) return hit;
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext("2d")!;
  const [r, g, b] = hexToRgba(color);
  const grad = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grad.addColorStop(0, `rgba(255,255,255,1)`);
  grad.addColorStop(0.08 * falloff, `rgba(${r},${g},${b},0.9)`);
  grad.addColorStop(0.25 * falloff, `rgba(${r},${g},${b},0.35)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.08)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  glowCache.set(key, t);
  return t;
}

/** Four-point lens-flare spike for bright stars. */
export function getStarSpikeTexture() {
  const key = "spike";
  const hit = glowCache.get(key);
  if (hit) return hit;
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext("2d")!;
  ctx.translate(S / 2, S / 2);
  for (let k = 0; k < 2; k++) {
    ctx.rotate(Math.PI / 2 * k);
    const g = ctx.createLinearGradient(-S / 2, 0, S / 2, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-S / 2, -1.5, S, 3);
  }
  const t = new THREE.CanvasTexture(c);
  glowCache.set(key, t);
  return t;
}
