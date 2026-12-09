import { simpleOg } from "@/app/og-pages";
import { ogSize } from "@/app/og";

export const alt = "Melissa Solorzano, desarrolladora fullstack: proyectos, CV y contacto";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return simpleOg("es");
}
