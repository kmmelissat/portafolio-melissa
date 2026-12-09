import { cvOg } from "@/app/og-pages";
import { ogSize } from "@/app/og";

export const alt = "Experiencia de Melissa Solorzano";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return cvOg("es");
}
