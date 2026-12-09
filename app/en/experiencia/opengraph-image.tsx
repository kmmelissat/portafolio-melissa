import { cvOg } from "@/app/og-pages";
import { ogSize } from "@/app/og";

export const alt = "Melissa Solorzano's experience";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return cvOg("en");
}
