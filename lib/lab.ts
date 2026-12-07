/* Experimentos de la app Fotos. Lo usan el cliente, las rutas /fotos/[slug] y el sitemap.
   ✏️ Para agregar uno: sumalo aquí y dibujalo en components/compu/Lab.tsx */
type T = { es: string; en: string };
export type Scene = "blobs" | "liquid" | "dots" | "marquee" | "sunset" | "bokeh" | "grid";
/* cada librería es un álbum: para sumar experimentos con otra, agregala aquí y usá su id en `lib` */
export type Lib = { id: string; name: string; kind: T; camera: string; url: string };
export const libs: Lib[] = [
  { id: "snell-glass", name: "snell-glass", kind: { es: "Vidrio líquido", en: "Liquid glass" }, camera: "WebGL2 · snell-glass 0.2.0", url: "https://www.masonwongcs.com/snell-glass" },
];
export type Exp = { id: string; lib: string; scene: Scene; tab: T; title: T; text: T; exif: T };

export const exps: Exp[] = [
  { lib: "snell-glass", id: "lente", scene: "blobs", exif: { es: "IOR 1.60 · ƒ/1.6 · 190 px", en: "IOR 1.60 · ƒ/1.6 · 190 px" }, tab: { es: "Lente", en: "Lens" },
    title: { es: "Vidrio que dobla la luz", en: "Glass that bends light" },
    text: { es: "Arrastrá el lente y jugá con los controles. Todo se refracta en vivo.", en: "Drag the lens and play with the controls. Everything refracts live." } },
  { lib: "snell-glass", id: "gotas", scene: "liquid", exif: { es: "merge 40 · 16 segmentos", en: "merge 40 · 16 segments" }, tab: { es: "Cometa", en: "Comet" },
    title: { es: "Una serpiente de mercurio", en: "A mercury serpent" },
    text: { es: "Te persigue y ondula. Mantené presionado para inflarla, soltá y estalla en gotas que vuelven.", en: "It chases you and ripples. Hold to inflate it, let go and it bursts into drops that come back." } },
  { lib: "snell-glass", id: "isla", scene: "dots", exif: { es: "preset nav · 9 estados", en: "nav preset · 9 states" }, tab: { es: "Isla", en: "Island" },
    title: { es: "Una isla que respira", en: "An island that breathes" },
    text: { es: "Música, llamadas, mapas, Face ID, AirDrop… La píldora cambia sola; tocala o elegí un estado abajo.", en: "Music, calls, maps, Face ID, AirDrop… The pill morphs on its own; tap it or pick a state below." } },
  { lib: "snell-glass", id: "prismas", scene: "marquee", exif: { es: "squircle · círculo · chaflán", en: "squircle · circle · chamfer" }, tab: { es: "Prismas", en: "Prisms" },
    title: { es: "Tres bordes, tres luces", en: "Three edges, three lights" },
    text: { es: "El mismo vidrio con distinto bisel. Pasá el puntero y presioná.", en: "The same glass with a different bezel. Hover and press." } },
  { lib: "snell-glass", id: "lupa", scene: "grid", exif: { es: "IOR 1.2 → 2.6 · gravedad", en: "IOR 1.2 → 2.6 · gravity" }, tab: { es: "Lupa", en: "Magnifier" },
    title: { es: "Una lupa para tirar", en: "A magnifier to throw" },
    text: { es: "Agarrala y lanzala: rebota y se aplasta contra los bordes. La rueda cambia el aumento.", en: "Grab it and throw it: it bounces and squashes against the edges. Scroll to zoom." } },
  { lib: "snell-glass", id: "burbujas", scene: "sunset", exif: { es: "merge 38 · 14 burbujas · gravedad", en: "merge 38 · 14 bubbles · gravity" }, tab: { es: "Agujero negro", en: "Black hole" },
    title: { es: "Burbujas y un agujero negro", en: "Bubbles and a black hole" },
    text: { es: "Mantené presionado: todo cae en espiral hacia tu dedo y se funde. Soltá y explota.", en: "Hold down: everything spirals into your finger and melts together. Let go and it explodes." } },
  { lib: "snell-glass", id: "escarcha", scene: "bokeh", exif: { es: "26 gotas · escarcha 1 → 0", en: "26 drops · frost 1 → 0" }, tab: { es: "Lluvia", en: "Rain" },
    title: { es: "Lluvia en la ventana", en: "Rain on the window" },
    text: { es: "Las gotas se juntan y resbalan sobre el vidrio empañado. Frotá para limpiarlo.", en: "Drops gather and slide down the fogged glass. Rub to wipe it clean." } },
];

export const findExp = (id: string) => exps.find((e) => e.id === id);
