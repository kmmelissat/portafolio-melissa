import { ImageResponse } from "next/og";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { projects } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Proyecto de Melissa Torres";

const mime: Record<string, string> = { jpg: "jpeg", jpeg: "jpeg", png: "png" };

/* Portada del proyecto: cover > 01 > 02 > cualquier imagen de su carpeta (los .mp4 no sirven) */
async function screenshot(slug: string) {
  const dir = path.join(process.cwd(), "public/shots", slug);
  const files = await readdir(dir).catch(() => [] as string[]);
  const images = files.filter((f) => /\.(jpe?g|png)$/i.test(f));
  const pick = ["cover", "01", "02"].map((n) => images.find((f) => f.toLowerCase().startsWith(`${n}.`))).find(Boolean) ?? images.sort()[0];
  if (!pick) return null;
  return `data:image/${mime[pick.split(".").pop()!.toLowerCase()]};base64,${(await readFile(path.join(dir, pick))).toString("base64")}`;
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, p = projects.find((x) => x.slug === slug)!;
  const shot = await screenshot(p.slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(135deg,#c9b6ff 0%,#ff9fc4 55%,#ffd9a8 100%)", color: "#1c1c1e", padding: "56px 64px", gap: 48, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, maxWidth: shot ? 480 : 900 }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", opacity: 0.7 }}>Caso de estudio</div>
          <div style={{ display: "flex", fontSize: p.name.length > 14 ? 64 : 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, marginTop: 18 }}>{p.name}</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 22, lineHeight: 1.25 }}>{p.line.es}</div>
          <div style={{ display: "flex", fontSize: 24, marginTop: 20, opacity: 0.75, flexWrap: "wrap" }}>{p.stack.slice(0, 5).join(" · ")}</div>
          <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 34, padding: "10px 24px", borderRadius: 99, background: "#1c1c1e", color: "#fff", fontSize: 24 }}>Melissa Torres · Fullstack</div>
        </div>
        {shot && (
          <div style={{ display: "flex", width: 560, height: 360, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 30px 60px -20px #0006", border: "6px solid #ffffffd9" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot} alt="" width={548} height={348} style={{ width: 548, height: 348, objectFit: "cover", objectPosition: "50% 0%" }} />
          </div>
        )}
      </div>
    ),
    size,
  );
}
