/* Experimentos de la app Fotos. Lo usan el cliente, las rutas /fotos/[slug] y el sitemap.
   ✏️ Para agregar uno: sumalo aquí y dibujalo en components/compu/Lab.tsx */
type T = { es: string; en: string };
export type Scene = "blobs" | "liquid" | "dots" | "marquee" | "sunset";
export type Exp = { id: string; scene: Scene; tab: T; title: T; text: T; exif: string };

export const exps: Exp[] = [
  { id: "lente", scene: "blobs", exif: "IOR 1.60 · ƒ/1.6 · 190 px", tab: { es: "Lente", en: "Lens" },
    title: { es: "Vidrio que dobla la luz", en: "Glass that bends light" },
    text: { es: "Arrastrá el lente y jugá con los controles. Todo se refracta en vivo.", en: "Drag the lens and play with the controls. Everything refracts live." } },
  { id: "gotas", scene: "liquid", exif: "merge 46 · 7 formas", tab: { es: "Gotas", en: "Drops" },
    title: { es: "Gotas que se funden", en: "Drops that melt together" },
    text: { es: "Mové el puntero: la gota grande te sigue y se derrite con las demás.", en: "Move your pointer: the big drop follows you and melts into the others." } },
  { id: "isla", scene: "dots", exif: "preset nav · 4 estados", tab: { es: "Isla", en: "Island" },
    title: { es: "Una isla que respira", en: "An island that breathes" },
    text: { es: "La píldora cambia de forma sola. Tocala para pasar al siguiente estado.", en: "The pill changes shape on its own. Tap it to jump to the next state." } },
  { id: "prismas", scene: "marquee", exif: "squircle · circle · chamfer", tab: { es: "Prismas", en: "Prisms" },
    title: { es: "Tres bordes, tres luces", en: "Three edges, three lights" },
    text: { es: "El mismo vidrio con distinto bisel. Pasá el puntero y presioná.", en: "The same glass with a different bezel. Hover and press." } },
  { id: "lupa", scene: "marquee", exif: "IOR 1.9 · depth 110", tab: { es: "Lupa", en: "Magnifier" },
    title: { es: "Una lupa en la punta del dedo", en: "A magnifier at your fingertip" },
    text: { es: "La lupa sigue al puntero. Presioná para acercar más.", en: "The magnifier follows your pointer. Press to zoom in further." } },
  { id: "burbujas", scene: "sunset", exif: "merge 30 · 9 burbujas", tab: { es: "Burbujas", en: "Bubbles" },
    title: { es: "Burbujas al atardecer", en: "Bubbles at sunset" },
    text: { es: "Suben, se tocan y se funden. Tocá para soltar más.", en: "They rise, touch and melt together. Tap to release more." } },
  { id: "escarcha", scene: "dots", exif: "frost 0 → 1 · blur 14", tab: { es: "Escarcha", en: "Frost" },
    title: { es: "Vidrio que se empaña", en: "Glass that fogs up" },
    text: { es: "El vidrio se empaña y se aclara solo. Tocalo para alternar.", en: "The glass fogs and clears on its own. Tap it to toggle." } },
];

export const findExp = (id: string) => exps.find((e) => e.id === id);
