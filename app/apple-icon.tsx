import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#c9b6ff,#ff9fc4 55%,#ffd9a8)", color: "#1c1c1e", fontSize: 96, fontWeight: 800, letterSpacing: -4 }}>MT</div>,
    size,
  );
}
