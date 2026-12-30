/** Soft round, size-attenuated points for starfields and the galaxy. */
export const pointsVertex = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
attribute float aTwinkle;
uniform float uTime;
uniform float uScale;
uniform float uAttenuate;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  float tw = 0.75 + 0.25 * sin(uTime * (1.0 + aTwinkle * 3.0) + aTwinkle * 40.0);
  vAlpha = tw;
  float size = aSize * uScale;
  gl_PointSize = uAttenuate > 0.5 ? size * (300.0 / -mv.z) : size;
  gl_PointSize = clamp(gl_PointSize, 0.0, 64.0);
  gl_Position = projectionMatrix * mv;
}`;

export const pointsFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 1.6);
  gl_FragColor = vec4(vColor * (1.0 + a), a * vAlpha);
}`;
