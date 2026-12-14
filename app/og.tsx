import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

/* Imagen para compartir (Open Graph y Twitter): 1200x630.
   Es una "captura" del escritorio del portafolio: wallpaper, barra de menú, ventana, nota y dock. */
export const ogSize = { width: 1200, height: 630 };

const pub = (f: string) => readFile(path.join(process.cwd(), "public", f));
const uri = async (f: string) => {
  const ext = path.extname(f).slice(1);
  const mime = ext === "svg" ? "image/svg+xml" : ext === "png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${(await pub(f)).toString("base64")}`;
};

/* bg: los íconos transparentes van sobre un "tile" para que todos tengan la misma forma */
const dock: { f: string; bg?: string }[] = [
  { f: "propi.png" }, { f: "boxful.svg", bg: "#1c1c1e" }, { f: "planify.svg" }, { f: "bloome.svg", bg: "#fff" },
  { f: "sourceai.svg", bg: "#1c1c1e" }, { f: "rumbo.svg" }, { f: "vendly.png" }, { f: "espino.png", bg: "#fff" },
];

const words = {
  es: { menu: ["Archivo", "Edición", "Ver", "Proyectos", "Contacto"], lang: "ES", date: "lun 7 dic  9:41", hi: "Hola, soy", role: "Desarrolladora fullstack", line: "Hago la interfaz, miro los datos y la mejoro.", note: "pendientes ✍️", todo: ["arreglar ese bug", "portafolio_final_v7", "abrir mis proyectos 👇"], file: "frappe-vacio.png", window: "sobre-mí.app" },
  en: { menu: ["File", "Edit", "View", "Projects", "Contact"], lang: "EN", date: "Mon Dec 7  9:41", hi: "Hi, I'm", role: "Fullstack developer", line: "I build the interface, read the data and improve it.", note: "to-do ✍️", todo: ["fix that bug", "portfolio_final_v7", "open my projects 👇"], file: "empty-frappe.png", window: "about-me.app" },
};
export const ogAlt = { es: "Melissa Solorzano, desarrolladora fullstack en El Salvador", en: "Melissa Solorzano, fullstack developer in El Salvador" };

export async function ogImage(lang: "es" | "en" = "es") {
  const w = words[lang];
  const [photo, sky, icons, regular, semi, bold] = await Promise.all([
    uri("melissa.jpg"),
    uri("compu/puntos.jpg"),
    Promise.all(dock.map((d) => uri(`compu/icons/${d.f}`))),
    pub("compu/fonts/MonaSans-Regular.otf"),
    pub("compu/fonts/MonaSans-SemiBold.otf"),
    pub("compu/fonts/MonaSans-Bold.otf"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Mona", color: "#f3f3f1", background: "#080808" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sky} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(180deg,#0000 40%,#0008 100%)" }} />

        {/* barra de menú */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 38, display: "flex", alignItems: "center", gap: 26, padding: "0 22px", fontSize: 17, background: "#0a0a0a8c", borderBottom: "1px solid #ffffff1a" }}>
          <span style={{ fontWeight: 700 }}>Melissa</span>
          {w.menu.map((m) => <span key={m} style={{ opacity: 0.8 }}>{m}</span>)}
          <span style={{ marginLeft: "auto", opacity: 0.85 }}>{w.lang}</span>
          <span style={{ opacity: 0.85 }}>{w.date}</span>
        </div>

        {/* ventana principal */}
        <div style={{ position: "absolute", top: 82, left: 64, width: 720, display: "flex", flexDirection: "column", borderRadius: 22, overflow: "hidden", background: "#0e0e0fe6", border: "1px solid #ffffff24", boxShadow: "0 50px 90px -20px #000, 0 0 0 1px #000a" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, height: 44, padding: "0 18px", borderBottom: "1px solid #ffffff14" }}>
            <div style={{ width: 13, height: 13, borderRadius: 7, background: "#ff5f57" }} />
            <div style={{ width: 13, height: 13, borderRadius: 7, background: "#febc2e" }} />
            <div style={{ width: 13, height: 13, borderRadius: 7, background: "#28c840" }} />
            <span style={{ marginLeft: 16, fontSize: 15, color: "#9b9b97" }}>{w.window}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 36, padding: "40px 44px 44px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" width={190} height={230} style={{ width: 190, height: 230, borderRadius: 18, objectFit: "cover", objectPosition: "50% 15%" }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 18, color: "#9b9b97", letterSpacing: 3, textTransform: "uppercase" }}>{w.hi}</span>
              <span style={{ fontSize: 74, fontWeight: 700, lineHeight: 1, letterSpacing: -2.5, marginTop: 10 }}>Melissa</span>
              <span style={{ fontSize: 74, fontWeight: 700, lineHeight: 1, letterSpacing: -2.5 }}>Solorzano</span>
              <span style={{ fontSize: 26, fontWeight: 600, marginTop: 18 }}>{w.role}</span>
              <span style={{ fontSize: 19, color: "#9b9b97", marginTop: 6, maxWidth: 380 }}>{w.line}</span>
            </div>
          </div>
        </div>

        {/* nota adhesiva */}
        <div style={{ position: "absolute", top: 96, right: 70, width: 300, display: "flex", flexDirection: "column", gap: 10, padding: "26px 26px 30px", background: "#fcefb6", color: "#1c1c1e", borderRadius: 6, transform: "rotate(4deg)", boxShadow: "0 24px 40px -12px #000a", fontSize: 21 }}>
          <span style={{ fontWeight: 700, fontSize: 23 }}>{w.note}</span>
          <span style={{ textDecoration: "line-through", opacity: 0.55 }}>{w.todo[0]}</span>
          <span style={{ textDecoration: "line-through", opacity: 0.55 }}>{w.todo[1]}</span>
          <span>{w.todo[2]}</span>
        </div>

        {/* archivo suelto en el escritorio */}
        <div style={{ position: "absolute", top: 380, right: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontSize: 15 }}>
          <span style={{ fontSize: 54 }}>☕</span>
          <span style={{ padding: "2px 8px", borderRadius: 6, background: "#0007" }}>{w.file}</span>
        </div>

        {/* dock */}
        <div style={{ position: "absolute", bottom: 26, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, padding: "10px 12px 8px", borderRadius: 24, background: "linear-gradient(180deg,#ffffff38,#ffffff1f)", border: "1px solid #ffffff4d", boxShadow: "0 20px 40px -10px #0009, inset 0 1px 0 #ffffff66" }}>
            {icons.map((src, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                <div style={{ width: 62, height: 62, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 14, overflow: "hidden", background: dock[i].bg ?? "transparent", boxShadow: "0 6px 12px -4px #0008" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" width={dock[i].bg ? 42 : 62} height={dock[i].bg ? 42 : 62} style={{ objectFit: "contain" }} />
                </div>
                <div style={{ width: 4, height: 4, borderRadius: 2, background: i < 3 ? "#ffffffcc" : "transparent" }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Mona", data: regular, weight: 400 },
        { name: "Mona", data: semi, weight: 600 },
        { name: "Mona", data: bold, weight: 700 },
      ],
    },
  );
}
