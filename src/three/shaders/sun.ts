import { NOISE_GLSL } from "./noise";

/** Boiling plasma surface with granulation, sunspots and limb darkening. */
export const sunVertex = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
void main(){
  vPos = position;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

export const sunFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uTint;
uniform float uTintMix;
uniform float uGain;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
${NOISE_GLSL}
void main(){
  vec3 p = normalize(vPos);
  float t = uTime * 0.04;
  float n1 = fbm(p * 3.0 + vec3(t, t*0.6, -t));
  float n2 = fbm(p * 9.0 - vec3(t*1.7));
  float cells = snoise(p * 28.0 + t*2.0) * 0.5 + 0.5;
  float spots = smoothstep(0.55, 0.72, fbm(p * 1.6 + vec3(0.0, t*0.2, 0.0)));
  float heat = 0.55 + n1 * 0.35 + n2 * 0.18 + cells * 0.12 - spots * 0.55;

  vec3 deep = vec3(0.85, 0.22, 0.02);
  vec3 mid  = vec3(1.0, 0.55, 0.08);
  vec3 hot  = vec3(1.0, 0.92, 0.55);
  vec3 col = mix(deep, mid, smoothstep(0.1, 0.55, heat));
  col = mix(col, hot, smoothstep(0.5, 0.95, heat));

  float mu = clamp(dot(vNormal, vView), 0.0, 1.0);
  float limb = pow(mu, 0.45);
  col *= mix(0.55, 1.0, limb);
  col += vec3(1.0, 0.45, 0.1) * pow(1.0 - mu, 3.0) * 0.8;

  // Recolour for other stars (red supergiant, blue-white, etc.).
  col = mix(col, uTint * dot(col, vec3(0.45)) * 1.4, uTintMix);
  gl_FragColor = vec4(col * uGain, 1.0);
}`;

/** Animated flame-like corona drawn on a camera-facing plane. */
export const coronaFragment = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
${NOISE_GLSL}
void main(){
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  float ang = atan(c.y, c.x);
  float n = fbm(vec3(cos(ang)*2.0, sin(ang)*2.0, r*1.5 - uTime*0.08));
  float rays = smoothstep(1.0, 0.25, r + n * 0.18);
  float glow = exp(-r * 3.2) * 1.4;
  float a = clamp((rays * 0.55 + glow) * smoothstep(1.0, 0.3, r), 0.0, 1.0);
  vec3 col = mix(vec3(1.0, 0.45, 0.1), vec3(1.0, 0.85, 0.5), glow);
  gl_FragColor = vec4(col * 1.3, a * 0.85);
}`;

export const planeVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
