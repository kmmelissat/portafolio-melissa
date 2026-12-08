import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { links, projects, ui, type Lang } from "@/lib/content";
import { exps, findExp, type Scene } from "@/lib/lab";
import { ogSize } from "./og";

/* Imágenes para compartir de Sobre mí, Experiencia, Contacto y Fotos: cada una con su propia escena */
const pub = (f: string) => readFile(path.join(process.cwd(), "public", f));
const uri = async (f: string) => `data:image/jpeg;base64,${(await pub(f)).toString("base64")}`;
const fonts = async () => {
  const [r, s, b] = await Promise.all(["Regular", "SemiBold", "Bold"].map((w) => pub(`compu/fonts/MonaSans-${w}.otf`)));
  return [{ name: "Mona", data: r, weight: 400 as const }, { name: "Mona", data: s, weight: 600 as const }, { name: "Mona", data: b, weight: 700 as const }];
};
const render = async (node: React.ReactElement) => new ImageResponse(node, { ...ogSize, fonts: await fonts() });

const Chip = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: "flex", alignSelf: "flex-start", padding: "10px 22px", borderRadius: 99, background: "#1c1c1e", color: "#fff", fontSize: 22 }}>{children}</div>
);
const Window = ({ title, children, style }: { title: string; children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ display: "flex", flexDirection: "column", borderRadius: 22, overflow: "hidden", background: "#fffffff2", boxShadow: "0 40px 80px -24px #0007", border: "1px solid #ffffff", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, height: 40, padding: "0 16px", background: "#f2f0f3", borderBottom: "1px solid #0000000f" }}>
      <div style={{ width: 12, height: 12, borderRadius: 6, background: "#ff5f57" }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: "#febc2e" }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: "#28c840" }} />
      <span style={{ marginLeft: 12, fontSize: 15, color: "#8a8790" }}>{title}</span>
    </div>
    {children}
  </div>
);

export async function aboutOg(lang: Lang) {
  const photo = await uri("melissa.jpg");
  return render(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, padding: "0 80px", background: "linear-gradient(135deg,#ffe2cf 0%,#fb9d9c 60%,#c9b6ff 100%)", color: "#1c1c1e", fontFamily: "Mona" }}>
      <div style={{ display: "flex", padding: 14, paddingBottom: 56, background: "#fff", borderRadius: 8, transform: "rotate(-5deg)", boxShadow: "0 40px 70px -20px #0008", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" width={330} height={400} style={{ width: 330, height: 400, objectFit: "cover", objectPosition: "50% 15%", borderRadius: 4 }} />
        <span style={{ position: "absolute", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 24, fontWeight: 600 }}>{lang === "es" ? "hola 👋" : "hi 👋"}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <span style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", opacity: 0.65 }}>{ui.aboutTitle[lang]}</span>
        <span style={{ fontSize: 92, fontWeight: 700, lineHeight: 0.95, letterSpacing: -3, marginTop: 14 }}>Melissa</span>
        <span style={{ fontSize: 92, fontWeight: 700, lineHeight: 0.95, letterSpacing: -3 }}>Solorzano</span>
        <span style={{ fontSize: 30, fontWeight: 600, marginTop: 22 }}>{ui.role[lang]} · El Salvador</span>
        <span style={{ fontSize: 22, marginTop: 10, opacity: 0.7, maxWidth: 560 }}>{lang === "es" ? "ESEN · beca Strachan · frontend, producto y datos" : "ESEN · Strachan scholarship · frontend, product and data"}</span>
      </div>
    </div>,
  );
}

export async function cvOg(lang: Lang) {
  const jobs = ["propi", "boxful", "vogue"].map((s) => projects.find((p) => p.slug === s)!);
  const icon = async (s: string, ext: string) => `data:image/${ext === "svg" ? "svg+xml" : "png"};base64,${(await pub(`compu/icons/${s}.${ext}`)).toString("base64")}`;
  const icons = await Promise.all([icon("propi", "png"), icon("boxful", "svg")]);
  return render(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 72px", background: "linear-gradient(135deg,#fcefb6 0%,#ffe2cf 50%,#fb9d9c 100%)", color: "#1c1c1e", fontFamily: "Mona" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 440 }}>
        <span style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", opacity: 0.65 }}>{ui.cvTitle[lang]}</span>
        <span style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.02, letterSpacing: -1.5, marginTop: 16 }}>{ui.cvHead[lang]} {ui.cvHeadAccent[lang]}</span>
        <div style={{ display: "flex", marginTop: 30 }}><Chip>Melissa Solorzano · Fullstack</Chip></div>
      </div>
      <Window title={lang === "es" ? "experiencia.pdf" : "experience.pdf"} style={{ flex: 1, transform: "rotate(2deg)" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "18px 30px 26px" }}>
          {jobs.map((j, i) => (
            <div key={j.slug} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 0", borderBottom: i < jobs.length - 1 ? "1px solid #00000012" : "none" }}>
              <div style={{ display: "flex", width: 56, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center", background: i === 1 ? "#1c1c1e" : i === 2 ? "#f2d7e0" : "transparent", overflow: "hidden" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {i < 2 ? <img src={icons[i]} alt="" width={i === 1 ? 38 : 56} height={i === 1 ? 38 : 56} /> : <span style={{ fontSize: 30, fontWeight: 700 }}>V</span>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 26, fontWeight: 700 }}>{j.name}</span>
                <span style={{ fontSize: 19, opacity: 0.6 }}>{j.role[lang]}</span>
              </div>
              <span style={{ fontSize: 17, opacity: 0.55, maxWidth: 160, textAlign: "right" }}>{j.period[lang]}</span>
            </div>
          ))}
        </div>
      </Window>
    </div>,
  );
}

export async function contactOg(lang: Lang) {
  return render(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 72px", background: "linear-gradient(135deg,#c9b6ff 0%,#fb9d9c 55%,#ffe2cf 100%)", color: "#1c1c1e", fontFamily: "Mona" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 470 }}>
        <span style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", opacity: 0.65 }}>{lang === "es" ? "Contacto" : "Contact"}</span>
        <span style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, marginTop: 16 }}>{ui.contactTitle[lang]}</span>
        <span style={{ fontSize: 24, marginTop: 20, opacity: 0.7 }}>{ui.contactText[lang]}</span>
      </div>
      <Window title={lang === "es" ? "Mensaje nuevo" : "New message"} style={{ flex: 1, transform: "rotate(-2deg)" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "8px 28px 28px", fontSize: 21 }}>
          {[[lang === "es" ? "Para" : "To", "Melissa Solorzano"], [lang === "es" ? "Asunto" : "Subject", lang === "es" ? "Hagamos algo juntas ✨" : "Let's build something ✨"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: "1px solid #00000012" }}><span style={{ opacity: 0.45 }}>{k}:</span><b>{v}</b></div>
          ))}
          <span style={{ marginTop: 18, opacity: 0.6, lineHeight: 1.4 }}>{lang === "es" ? "Hola Melissa, vi tu portafolio y…" : "Hi Melissa, I saw your portfolio and…"}</span>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 26 }}>
            <span style={{ fontSize: 17, opacity: 0.5 }}>{links.linkedin.replace("https://www.", "")}</span>
            <div style={{ display: "flex", padding: "10px 24px", borderRadius: 99, background: "#0a84ff", color: "#fff", fontWeight: 600 }}>{lang === "es" ? "Enviar ↑" : "Send ↑"}</div>
          </div>
        </div>
      </Window>
    </div>,
  );
}

/* colores de cada escena del laboratorio, para que cada foto tenga su luz */
const sceneBg: Record<Scene, string> = {
  blobs: "linear-gradient(135deg,#ff9fc4,#c9b6ff 50%,#7fd8ff)",
  liquid: "linear-gradient(135deg,#0f1020,#3b3f5c 50%,#b8c2d6)",
  dots: "linear-gradient(135deg,#101418,#1f3a4d 60%,#5ad1c8)",
  marquee: "linear-gradient(135deg,#ffd9a8,#ff9f6b 50%,#ff5f8f)",
  sunset: "linear-gradient(180deg,#2b0f3a,#b8336a 55%,#ffb36b)",
  bokeh: "linear-gradient(135deg,#0d1b2a,#335c81 55%,#9ec5e8)",
  grid: "linear-gradient(135deg,#f6f5f6,#d9d4f5 55%,#a9c7ff)",
  press: "linear-gradient(135deg,#1e1e1e,#0d99ff)",
  menu: "linear-gradient(135deg,#1e1e1e,#f24e1e)",
  stack: "linear-gradient(135deg,#1e1e1e,#14ae5c)",
};
const Glass = ({ size, x, y }: { size: number; x: number; y: number }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size, background: "radial-gradient(circle at 30% 25%,#ffffffcc,#ffffff33 40%,#ffffff10 70%)", border: "2px solid #ffffff99", boxShadow: "0 30px 60px -20px #0008, inset 0 -10px 30px #ffffff40" }} />
);

export async function photosOg(lang: Lang, id?: string) {
  const e = id ? findExp(id) : undefined;
  const title = e ? e.title[lang] : lang === "es" ? "Experimentos con vidrio líquido" : "Liquid glass experiments";
  const sub = e ? e.exif[lang] : `${exps.filter((x) => x.lib === "snell-glass").length} ${lang === "es" ? "experimentos · WebGL2 · refracción real" : "experiments · WebGL2 · real refraction"}`;
  const tiles = (e ? [e] : exps.slice(0, 6));
  return render(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: e ? sceneBg[e.scene] : "#111", color: "#fff", fontFamily: "Mona", overflow: "hidden" }}>
      {!e && (
        <div style={{ position: "absolute", right: 40, top: 40, display: "flex", flexWrap: "wrap", width: 600, gap: 14 }}>
          {tiles.map((x, i) => <div key={x.id} style={{ width: 190, height: 170, borderRadius: 16, background: sceneBg[x.scene], transform: `rotate(${[-3, 2, -1, 3, -2, 1][i]}deg)` }} />)}
        </div>
      )}
      <Glass size={e ? 380 : 260} x={e ? 700 : 760} y={e ? 120 : 200} />
      <Glass size={e ? 140 : 110} x={e ? 1020 : 680} y={e ? 60 : 90} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", background: "linear-gradient(90deg,#000a,#0000)" }}>
        <span style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", opacity: 0.75 }}>{lang === "es" ? "Fotos" : "Photos"}{e ? ` · ${e.tab[lang]}` : ""}</span>
        <span style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, marginTop: 16 }}>{title}</span>
        <span style={{ fontSize: 22, marginTop: 18, opacity: 0.8 }}>{sub}</span>
        <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 30, padding: "10px 22px", borderRadius: 99, background: "#ffffff26", border: "1px solid #ffffff55", fontSize: 22 }}>Melissa Solorzano · Fullstack</div>
      </div>
    </div>,
  );
}

/* versión rápida: portada de fanzine, igual que la página (papel, titular en Anton, foto con cinta) */
export async function simpleOg(lang: Lang) {
  const es = lang === "es";
  const [photo, anton, base] = await Promise.all([uri("melissa.jpg"), pub("compu/fonts/Anton-Regular.ttf"), fonts()]);
  const paper = "#f4efe6", ink = "#1a1418", pink = "#e8548c", yellow = "#ffd23f";
  const lines = es ? ["Construyo", "productos", "web que la", "gente usa."] : ["I build", "web products", "people", "actually use."];
  const Head = ({ children, i }: { children: string; i: number }) => (
    <div style={{ display: "flex", alignSelf: "flex-start", position: "relative", paddingLeft: i === 1 ? 40 : 0, color: i === 3 ? pink : ink }}>
      {i === 1 && <div style={{ position: "absolute", left: 30, right: -10, top: 34, bottom: 4, background: yellow, transform: "rotate(-1.2deg)", borderRadius: 8 }} />}
      <span style={{ position: "relative" }}>{children.toUpperCase()}</span>
    </div>
  );
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "44px 64px", background: paper, color: ink, fontFamily: "Mona" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 2, textTransform: "uppercase", paddingBottom: 14, borderBottom: `3px solid ${ink}` }}>
        <span>{es ? "Nº 01 · Edición fullstack" : "No. 01 · Fullstack issue"}</span>
        <span>San Salvador, SV</span>
        <span>{es ? "Gratis · Llévate uno" : "Free · Take one"}</span>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, fontFamily: "Anton", fontSize: 104, lineHeight: 0.92 }}>
          {lines.map((l, i) => <Head key={l} i={i}>{l}</Head>)}
        </div>
        <div style={{ display: "flex", position: "relative", padding: 12, paddingBottom: 48, background: "#fff", transform: "rotate(4deg)", boxShadow: "0 30px 60px -20px #0006" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={270} height={330} style={{ width: 270, height: 330, objectFit: "cover", objectPosition: "50% 15%" }} />
          <span style={{ position: "absolute", bottom: 10, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 22 }}>{es ? "← esta soy yo" : "← that's me"}</span>
          <div style={{ position: "absolute", top: 6, left: -36, width: 110, height: 30, background: "#ffd23fb3", transform: "rotate(-28deg)" }} />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 14, borderTop: `3px solid ${ink}` }}>
        <span style={{ fontFamily: "Anton", fontSize: 44, letterSpacing: 1 }}>MELISSA SOLORZANO</span>
        <span style={{ fontSize: 22, fontWeight: 600 }}>{ui.role[lang]} · {es ? "proyectos, CV y contacto" : "projects, resume and contact"}</span>
      </div>
    </div>,
    { ...ogSize, fonts: [...base, { name: "Anton", data: anton, weight: 400 as const }] },
  );
}
