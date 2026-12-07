import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/* Texturas desde ImageBitmap: el navegador decodifica la imagen fuera del hilo principal.
   Con useTexture la decodificación pasaba al subirla a la GPU y congelaba la carga del cuarto. */
export function useBitmaps(urls: string[], setup?: (t: THREE.Texture) => void) {
  const bitmaps = useLoader(THREE.ImageBitmapLoader, urls, (l) => l.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" })) as ImageBitmap[];
  return useMemo(() => bitmaps.map((b) => { const t = new THREE.Texture(b); t.flipY = false; setup?.(t); t.needsUpdate = true; return t; }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bitmaps]);
}
