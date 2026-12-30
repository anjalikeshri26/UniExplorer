/** Fresnel rim glow that makes atmospheres glow on the day side. */
export const atmosphereVertex = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vPosW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPosW = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
uniform vec3 uSunPos;
varying vec3 vNormalW;
varying vec3 vPosW;
void main(){
  vec3 viewDir = normalize(cameraPosition - vPosW);
  vec3 sunDir = normalize(uSunPos - vPosW);
  float fres = pow(clamp(1.0 - abs(dot(vNormalW, viewDir)), 0.0, 1.0), 2.6);
  float day = smoothstep(-0.35, 0.6, dot(vNormalW, sunDir));
  float a = fres * day * uIntensity;
  gl_FragColor = vec4(uColor * a * 1.6, a);
}`;
