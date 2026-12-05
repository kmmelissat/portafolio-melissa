"use client";
import { useCallback, useRef } from "react";
import ShaderImage, { type Handle } from "./ShaderImage";
import { bars, sketch, drop } from "./shaders";
import { ui } from "@/lib/content";

/* Página temporal para elegir la firma visual. Se borra al decidir. */
const options = [
  { id: "A", name: "Lectura", idea: "De los datos a la pantalla: la imagen se levanta como una gráfica de barras y se acomoda.", cursor: "El cursor ecualiza las columnas.", footer: "En el footer: una gráfica que podés dibujar arrastrando.", fragment: bars },
  { id: "B", name: "Boceto", idea: "De la idea al producto: primero aparecen las líneas de la interfaz y después se pinta terminada.", cursor: "El cursor es una lupa que muestra la estructura.", footer: "En el footer: tu correo en boceto que se va pintando al pasar el cursor.", fragment: sketch },
  { id: "C", name: "Gota", idea: "Tu liquid glass convertido en gesto: una gota se expande y revela la imagen refractándola.", cursor: "El cursor es una lente de vidrio que amplía.", footer: "En el footer: una superficie de agua que reacciona a cada clic.", fragment: drop },
];

const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function titles(): Promise<[HTMLCanvasElement, HTMLCanvasElement]> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-geist") || "sans-serif";
  await document.fonts.load(`300 100px ${family}`);
  const make = () => {
    const c = document.createElement("canvas"); c.width = 1600; c.height = 440;
    const g = c.getContext("2d")!;
    g.fillStyle = "#080808"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#f3f3f1"; g.font = `300 132px ${family}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("Construyo productos web", 800, 140); g.fillText("que la gente usa.", 800, 300);
    return c;
  };
  return [make(), make()];
}

function Option({ o, a, b }: { o: (typeof options)[number]; a: string; b: string }) {
  const title = useRef<Handle>(null), shot = useRef<Handle>(null);
  const loadShots = useCallback(() => Promise.all([image(a), image(b)]) as Promise<[HTMLImageElement, HTMLImageElement]>, [a, b]);
  return (
    <section className="labOption" id={`opcion-${o.id}`}>
      <header><h2>{o.id}. {o.name}</h2><p>{o.idea} {o.cursor}</p><p>{o.footer}</p></header>
      <p className="muted">Titular</p>
      <ShaderImage ref={title} fragment={o.fragment} load={titles} ratio={1600 / 440} label={ui.headline.es} />
      <p className="muted">Captura: entrada, cursor y cambio de pantalla</p>
      <ShaderImage ref={shot} fragment={o.fragment} load={loadShots} ratio={1.756} label="Captura de Propi" />
      <div className="labActions">
        <button className="pill" onClick={() => { title.current?.replay(); shot.current?.replay(); }}>Repetir entrada</button>
        <button className="pill swap" onClick={() => shot.current?.swap()}>Cambiar captura</button>
      </div>
    </section>
  );
}

export default function Lab({ a, b }: { a: string; b: string }) {
  return (
    <main className="page lab">
      <h1>Firma visual</h1>
      <p className="muted">Tres prototipos. Pasá el cursor por encima y probá los botones. Nada de esto está aplicado todavía.</p>
      {options.map((o) => <Option key={o.id} o={o} a={a} b={b} />)}
    </main>
  );
}
