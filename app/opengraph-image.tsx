import { ogAlt, ogImage, ogSize } from "./og";

export const alt = ogAlt.es;
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("es");
}
