/* Experimentos de la app Fotos. Lo usan el cliente, las rutas /fotos/[slug] y el sitemap.
   ✏️ Para agregar uno: sumalo aquí y dibujalo en components/compu/Lab.tsx */
type T = { es: string; en: string };
export type Scene = "blobs" | "liquid" | "dots" | "marquee" | "sunset" | "bokeh" | "grid" | "press" | "menu" | "stack";
/* cada librería es un álbum: para sumar experimentos con otra, agregala aquí y usá su id en `lib` */
export type Lib = { id: string; name: string; kind: T; camera: string; url: string };
export const libs: Lib[] = [
  { id: "snell-glass", name: "snell-glass", kind: { es: "Vidrio líquido", en: "Liquid glass" }, camera: "WebGL2 · snell-glass 0.2.0", url: "https://www.masonwongcs.com/snell-glass" },
  { id: "liquid-glass", name: "liquid-glass", kind: { es: "Vidrio líquido · componentes", en: "Liquid glass · components" }, camera: "WebGL2 · liquid-glass 3.4 · React 19", url: "https://liquidglass.onemorethink.dev/docs" },
  { id: "detalles", name: "detalles", kind: { es: "Microinteracciones", en: "Micro-interactions" }, camera: "CSS · transiciones · reglas de Emil Kowalski", url: "https://github.com/emilkowalski/skills" },
];
export type Exp = { id: string; lib: string; scene: Scene; tab: T; title: T; text: T; exif: T; look: T[] };
/* text: qué hacer (queda fijo arriba). look: "¿Qué estoy viendo?", dos o tres líneas en palabras simples. */

export const exps: Exp[] = [
  { lib: "snell-glass", id: "lente", look: [{ es: "La luz se dobla al entrar y al salir del vidrio, como en un vaso de agua. «Refracción» es cuánto se dobla.", en: "Light bends going in and out of the glass, like in a glass of water. “Refraction” is how much it bends." }, { es: "«Escarcha» empaña lo que hay detrás; «Dispersión» separa los colores como un prisma.", en: "“Frost” fogs what's behind it; “Dispersion” splits the colors like a prism." }, { es: "Nada es una imagen: el vidrio se calcula en vivo en cada cuadro.", en: "Nothing here is an image: the glass is computed live every frame." }],
    scene: "blobs", exif: { es: "IOR 1.60 · ƒ/1.6 · 190 px", en: "IOR 1.60 · ƒ/1.6 · 190 px" }, tab: { es: "Lente", en: "Lens" },
    title: { es: "Vidrio que dobla la luz", en: "Glass that bends light" },
    text: { es: "Arrastrá el lente y jugá con los controles. Todo se refracta en vivo.", en: "Drag the lens and play with the controls. Everything refracts live." } },
  { lib: "snell-glass", id: "gotas", look: [{ es: "Son 16 gotas de vidrio que se funden cuando se acercan.", en: "It's 16 glass drops that melt together when they get close." }, { es: "Cada gota sigue a la de adelante con un resorte; por eso ondula.", en: "Each drop follows the one ahead on a spring; that's why it ripples." }, { es: "Al soltar, se separan y vuelven solas a la fila.", en: "Let go and they scatter, then find their way back in line." }],
    scene: "liquid", exif: { es: "merge 40 · 16 segmentos", en: "merge 40 · 16 segments" }, tab: { es: "Cometa", en: "Comet" },
    title: { es: "Una serpiente de mercurio", en: "A mercury serpent" },
    text: { es: "Te persigue y ondula. Mantené presionado para inflarla, soltá y estalla en gotas que vuelven.", en: "It chases you and ripples. Hold to inflate it, let go and it bursts into drops that come back." } },
  { lib: "snell-glass", id: "isla", look: [{ es: "Una sola píldora de vidrio que cambia de forma con resortes, como la isla de un iPhone.", en: "A single glass pill that changes shape on springs, like an iPhone's island." }, { es: "Primero llega la forma y después aparece el contenido, nunca a la vez.", en: "The shape arrives first and the content shows up after, never both at once." }],
    scene: "dots", exif: { es: "preset nav · 9 estados", en: "nav preset · 9 states" }, tab: { es: "Isla", en: "Island" },
    title: { es: "Una isla que respira", en: "An island that breathes" },
    text: { es: "Música, llamadas, mapas, Face ID, AirDrop… La píldora cambia sola; tocala o elegí un estado abajo.", en: "Music, calls, maps, Face ID, AirDrop… The pill morphs on its own; tap it or pick a state below." } },
  { lib: "snell-glass", id: "prismas", look: [{ es: "El mismo vidrio con tres bordes distintos.", en: "The same glass with three different edges." }, { es: "El borde decide cómo se curva la luz en la orilla: suave, redonda o cortada.", en: "The edge decides how light curves at the rim: soft, round or cut." }, { es: "Se inclinan con el puntero para que veas moverse el reflejo.", en: "They tilt with your pointer so you can watch the reflection move." }],
    scene: "marquee", exif: { es: "squircle · círculo · chaflán", en: "squircle · circle · chamfer" }, tab: { es: "Prismas", en: "Prisms" },
    title: { es: "Tres bordes, tres luces", en: "Three edges, three lights" },
    text: { es: "El mismo vidrio con distinto bisel. Pasá el puntero y presioná.", en: "The same glass with a different bezel. Hover and press." } },
  { lib: "snell-glass", id: "lupa", look: [{ es: "Más refracción = más aumento. La rueda del mouse lo sube o lo baja.", en: "More refraction = more magnification. The scroll wheel turns it up or down." }, { es: "Tiene gravedad: al chocar con un borde se aplasta y rebota.", en: "It has gravity: when it hits an edge it squashes and bounces." }, { es: "Al agarrarla aumenta un poco más, para que sientas que la tenés.", en: "It zooms a bit more while you hold it, so you feel you've got it." }],
    scene: "grid", exif: { es: "IOR 1.2 → 2.6 · gravedad", en: "IOR 1.2 → 2.6 · gravity" }, tab: { es: "Lupa", en: "Magnifier" },
    title: { es: "Una lupa para tirar", en: "A magnifier to throw" },
    text: { es: "Agarrala y lanzala: rebota y se aplasta contra los bordes. La rueda cambia el aumento.", en: "Grab it and throw it: it bounces and squashes against the edges. Scroll to zoom." } },
  { lib: "snell-glass", id: "burbujas", look: [{ es: "Las burbujas se funden cuando se tocan, como gotas de aceite.", en: "The bubbles melt together when they touch, like drops of oil." }, { es: "Al presionar, una fuerza las atrae y otra las hace girar: por eso caen en espiral.", en: "While you press, one force pulls them in and another spins them: that's the spiral." }, { es: "Al soltar, cada una sale disparada desde tu dedo.", en: "Let go and each one shoots away from your finger." }],
    scene: "sunset", exif: { es: "merge 38 · 14 burbujas · gravedad", en: "merge 38 · 14 bubbles · gravity" }, tab: { es: "Agujero negro", en: "Black hole" },
    title: { es: "Burbujas y un agujero negro", en: "Bubbles and a black hole" },
    text: { es: "Mantené presionado: todo cae en espiral hacia tu dedo y se funde. Soltá y explota.", en: "Hold down: everything spirals into your finger and melts together. Let go and it explodes." } },
  { lib: "snell-glass", id: "escarcha", look: [{ es: "El vaho es la misma ciudad, desenfocada; donde frotás se ve nítida.", en: "The fog is the same city, blurred; wherever you rub, it turns sharp." }, { es: "El vaho vuelve despacio, como en una ventana de verdad.", en: "The fog creeps back slowly, like on a real window." }, { es: "Las gotas son vidrio real: se juntan, crecen y resbalan.", en: "The drops are real glass: they merge, grow and slide down." }],
    scene: "bokeh", exif: { es: "26 gotas · escarcha 1 → 0", en: "26 drops · frost 1 → 0" }, tab: { es: "Lluvia", en: "Rain" },
    title: { es: "Lluvia en la ventana", en: "Rain on the window" },
    text: { es: "Las gotas se juntan y resbalan sobre el vidrio empañado. Frotá para limpiarlo.", en: "Drops gather and slide down the fogged glass. Rub to wipe it clean." } },
  { lib: "liquid-glass", id: "botones", look: [{ es: "Cada botón es una gota de vidrio que se estira cuando lo mantenés presionado y lo arrastrás.", en: "Each button is a drop of glass that stretches when you hold and drag it." }, { es: "El botón de acción se parte en dos mientras trabaja y se vuelve a juntar cuando termina.", en: "The action button splits in two while it works and merges back when it's done." }, { es: "Todo se dibuja en WebGL: no hay imágenes, el vidrio mira lo que hay detrás en vivo.", en: "It's all drawn in WebGL: no images, the glass looks at what's behind it live." }],
    scene: "sunset", exif: { es: "GlassButton · ActionButton · SlideToConfirm", en: "GlassButton · ActionButton · SlideToConfirm" }, tab: { es: "Botones", en: "Buttons" },
    title: { es: "Botones de vidrio", en: "Glass buttons" },
    text: { es: "Mantené presionado y arrastrá un botón. Probá «Enviar» y deslizá el control de abajo.", en: "Hold and drag a button. Try “Send” and slide the control below." } },
  { lib: "liquid-glass", id: "controles", look: [{ es: "Una lente de vidrio viaja entre las pestañas, y la perilla del interruptor y del control deslizante también es una lente.", en: "A glass lens travels between the tabs, and the knobs of the switch and the slider are lenses too." }, { es: "Cuando movés el control deslizante, la lente se estira en la dirección del movimiento.", en: "When you move the slider, the lens stretches in the direction of the motion." }, { es: "Cada uno de estos controles abre su propio contexto WebGL, por eso conviene usarlos con medida.", en: "Each of these controls opens its own WebGL context, so use them sparingly." }],
    scene: "blobs", exif: { es: "Tabs · Switch · RangeSlider · Select", en: "Tabs · Switch · RangeSlider · Select" }, tab: { es: "Controles", en: "Controls" },
    title: { es: "Controles con lente", en: "Controls with a lens" },
    text: { es: "Cambiá de pestaña, mové el volumen y prendé el interruptor.", en: "Switch tabs, move the volume and flip the switch." } },
  { lib: "liquid-glass", id: "capas", look: [{ es: "El menú y el aviso no aparecen de golpe: nacen del propio botón, como una gota que se despega.", en: "The menu and the popover don't just appear: they grow out of their own button, like a drop peeling off." }, { es: "La tarjeta desvía lo que tiene detrás; con «live» se vuelve a dibujar en cada cuadro, así que solo úsalo si el fondo se mueve.", en: "The card bends what's behind it; with “live” it redraws every frame, so only use it if the background moves." }],
    scene: "bokeh", exif: { es: "Popover · Menu · Card", en: "Popover · Menu · Card" }, tab: { es: "Capas", en: "Layers" },
    title: { es: "Superficies que nacen del botón", en: "Surfaces that grow from the button" },
    text: { es: "Abrí el aviso y el menú, y activá «live» para ver la tarjeta refractar las bolitas.", en: "Open the popover and the menu, and turn on “live” to see the card refract the dots." } },
  { lib: "detalles", id: "presionar", look: [{ es: "Se hunde al tocarlo: se achica a 97% en 160 ms y sentís que te escuchó.", en: "It sinks when pressed: it shrinks to 97% in 160 ms, so you feel it heard you." }, { es: "Borrar pide paciencia: se llena en 2 s y, si soltás antes, se vacía rápido y no pasa nada.", en: "Delete asks for patience: it fills over 2 s, and if you let go early it empties fast and nothing happens." }],
    scene: "press", exif: { es: "scale 0.97 · 160 ms · 2 s lineal", en: "scale 0.97 · 160 ms · 2 s linear" }, tab: { es: "Presionar", en: "Press" },
    title: { es: "Un botón que te escucha", en: "A button that hears you" },
    text: { es: "Presioná «Guardar» y mantené «Borrar» en los dos frames.", en: "Press “Save” and hold “Delete” in both frames." } },
  { lib: "detalles", id: "origen", look: [{ es: "Nace de su botón: se agranda desde la esquina donde tocaste, no desde el medio.", en: "It grows from its button: from the corner you tapped, not from the middle." }, { es: "Nada sale de la nada: empieza casi de su tamaño (96%) y transparente, no desde un punto.", en: "Nothing comes from nothing: it starts nearly full size (96%) and transparent, not from a dot." }, { es: "Rápido al principio: 180 ms que arrancan ya. Lo que arranca lento se siente lento.", en: "Fast at the start: 180 ms that move right away. What starts slow feels slow." }],
    scene: "menu", exif: { es: "scale 0.96 → 1 · 180 ms · ease-out", en: "scale 0.96 → 1 · 180 ms · ease-out" }, tab: { es: "Origen", en: "Origin" },
    title: { es: "Menús que nacen del botón", en: "Menus that grow from the button" },
    text: { es: "Abrí el menú en los dos frames y mirá el punto naranja.", en: "Open the menu in both frames and watch the orange dot." } },
  { lib: "detalles", id: "avisos", look: [{ es: "Una pila, no una lista: los avisos viejos se achican detrás en vez de empujar todo.", en: "A stack, not a list: older toasts shrink behind instead of pushing everything." }, { es: "No se traba si tocás rápido: cada aviso sigue desde donde iba en vez de reiniciar.", en: "It doesn't stutter when you tap fast: each toast continues from where it was instead of restarting." }, { es: "Entra y sale por el mismo lado, así se entiende de dónde vino.", en: "It enters and leaves the same way, so you can tell where it came from." }],
    scene: "stack", exif: { es: "pila · 400 ms ease · interrumpible", en: "stack · 400 ms ease · interruptible" }, tab: { es: "Avisos", en: "Toasts" },
    title: { es: "Avisos que se apilan", en: "Toasts that stack" },
    text: { es: "Tocá «Enviar aviso» varias veces seguidas en los dos frames.", en: "Tap “Send toast” several times in a row in both frames." } },
];

export const findExp = (id: string) => exps.find((e) => e.id === id);
