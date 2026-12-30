import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

/** Cinematic post-processing: bloom on bright light sources, film grain and vignette. */
export function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={1.1} luminanceThreshold={0.85} luminanceSmoothing={0.2} radius={0.75} />
      <Noise premultiply opacity={0.3} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.28} darkness={0.78} />
    </EffectComposer>
  );
}
