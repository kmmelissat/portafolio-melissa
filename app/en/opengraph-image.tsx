import { ogAlt, ogImage, ogSize } from "../og";

export const alt = ogAlt.en;
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage("en");
}
