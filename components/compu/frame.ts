/* Qué parte de la vista ocupa la pantalla de la laptop al final del zoom.
   La usan la cámara 3D y el escritorio HTML para coincidir exactamente. */
const K = 0.5734; // 2·tan(fov/2) con fov 32
export function frame(w: number, h: number) {
  const aspect = w / h, small = w < 700;
  const d = small ? Math.min(1.94 / K, 3 / (K * aspect)) : Math.max(1.94 / (K * 0.84), 3 / (K * aspect * 0.87));
  const sh = (1.94 / (K * d)) * h;
  return { d, width: small ? w : sh * (3 / 1.94), height: small ? h : sh };
}
