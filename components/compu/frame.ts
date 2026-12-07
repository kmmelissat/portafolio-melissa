/* Qué parte de la vista ocupa la pantalla de la laptop al final del zoom.
   La usan la cámara 3D y el escritorio HTML para coincidir exactamente. */
const K = 0.5734; // 2·tan(fov/2) con fov 32
/* en el celular el destino es el iPhone de la mesa (ver IPhone en Devices.tsx): pantalla de 0.695 x 1.48, boca arriba.
   `up` es hacia dónde queda "arriba" de la pantalla en el mundo (el iPhone está girado -0.28 rad) */
export const PHONE = { x: 2.75, y: 0.104, z: 0.8, up: [Math.sin(0.28), 0, -Math.cos(0.28)] as const };
/* en pantallas grandes, al tocar el iPhone: la cámara va al iPhone y su pantalla entra completa en la vista, con un margen */
export function celFrame(w: number, h: number) {
  const d = Math.max(1.48 / K, 0.695 / (K * (w / h))) / 0.9, height = (1.48 / (K * d)) * h;
  return { d, width: height * (0.695 / 1.48), height };
}
export function frame(w: number, h: number) {
  const aspect = w / h, small = w <= 700;
  const d = small ? Math.min(1.48 / K, 0.695 / (K * aspect)) : Math.max(1.94 / (K * 0.84), 3 / (K * aspect * 0.87));
  const sh = (1.94 / (K * d)) * h;
  return { d, phone: small, width: small ? w : sh * (3 / 1.94), height: small ? h : sh };
}
