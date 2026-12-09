"use client";
import { DepthOfField, EffectComposer, N8AO, Vignette, Bloom } from "@react-three/postprocessing";

/* efectos de pantalla, en su propio archivo: el teléfono nunca los usa, así que no los descarga ni los parsea */
export default function Effects({ q }: { q: number }) {
  return (
    <EffectComposer multisampling={q === 2 ? 2 : 0}>
      {q === 2 ? <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.8} color="#4a1830" /> : <></>}
      {q === 2 ? <DepthOfField target={[0, 1, -0.7]} worldFocusRange={4.5} bokehScale={2.6} /> : <></>}
      <Bloom mipmapBlur intensity={0.5} luminanceThreshold={1.1} />
      <Vignette offset={0.25} darkness={0.5} />
    </EffectComposer>
  );
}
