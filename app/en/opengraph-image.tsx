import { ogAlt, ogImage, ogSize } from "@/app/og";

export const alt = ogAlt.en;
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("en");
}
