import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

/* Imagen para compartir (Open Graph y Twitter): 1200x630 */
export const ogSize = { width: 1200, height: 630 };

export async function ogImage() {
  const photo = `data:image/jpeg;base64,${(await readFile(path.join(process.cwd(), "public/melissa.jpg"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "64px 80px", background: "linear-gradient(135deg,#c9b6ff 0%,#ff9fc4 55%,#ffd9a8 100%)", color: "#1c1c1e" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 650 }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: 6, textTransform: "uppercase", opacity: 0.7 }}>Portafolio</div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1, letterSpacing: -3, marginTop: 20 }}>Melissa Torres</div>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 500, marginTop: 26 }}>Desarrolladora Fullstack</div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 14, opacity: 0.75 }}>Next.js · React · TypeScript · NestJS · Flutter</div>
          <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 38, padding: "12px 26px", borderRadius: 99, background: "#1c1c1e", color: "#fff", fontSize: 26 }}>El Salvador</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" width={380} height={380} style={{ width: 380, height: 380, borderRadius: 190, objectFit: "cover", objectPosition: "50% 15%", border: "10px solid #ffffffcc" }} />
      </div>
    ),
    ogSize,
  );
}
