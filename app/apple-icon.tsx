import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// la misma m con estrella de la pestaña (app/icon.svg), rosa sobre blanco
export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), "app/icon.svg"), "utf8");
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#FFFFFF" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={150} height={150} style={{ margin: "auto" }} alt="" />
    </div>,
    size,
  );
}
