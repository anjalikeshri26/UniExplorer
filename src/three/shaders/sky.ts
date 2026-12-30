import { NOISE_GLSL } from "./noise";

/** Procedural Milky Way band + coloured nebulae painted on the inside of a huge sphere. */
export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}`;

export const skyFragment = /* glsl */ `
varying vec3 vDir;
uniform float uIntensity;
${NOISE_GLSL}
void main(){
  vec3 d = normalize(vDir);
  // Galactic plane tilted ~60° to the ecliptic.
  vec3 gNormal = normalize(vec3(0.0, 0.5, 0.866));
  float b = dot(d, gNormal);
  float band = exp(-b*b*28.0);
  // Brighter galactic centre direction.
  vec3 gc = normalize(vec3(-0.9, -0.25, 0.15));
  float core = pow(max(dot(d, gc), 0.0), 6.0);

  float clouds = fbm(d * 3.5) * 0.5 + 0.5;
  float fine = fbm(d * 12.0) * 0.5 + 0.5;
  float dust = smoothstep(0.45, 0.75, fbm(d * 6.0 + 4.0) * 0.5 + 0.5) * band;

  vec3 col = vec3(0.0);
  col += vec3(0.55, 0.5, 0.75) * band * clouds * 0.35;
  col += vec3(1.0, 0.78, 0.55) * band * core * 1.4 * fine;
  col -= vec3(0.25, 0.22, 0.2) * dust * 0.6;

  // Faint colourful nebulae scattered across the sky.
  float neb1 = smoothstep(0.55, 0.9, fbm(d * 2.2 + 11.0) * 0.5 + 0.5);
  float neb2 = smoothstep(0.6, 0.95, fbm(d * 2.6 - 7.0) * 0.5 + 0.5);
  col += vec3(0.35, 0.1, 0.45) * neb1 * 0.25;
  col += vec3(0.05, 0.25, 0.4) * neb2 * 0.22;

  col = max(col, vec3(0.0)) * uIntensity;
  gl_FragColor = vec4(col + vec3(0.004, 0.005, 0.012), 1.0);
}`;
