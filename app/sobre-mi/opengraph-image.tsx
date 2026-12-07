import { aboutOg } from "../og-pages";
import { ogSize } from "../og";

export const alt = "Sobre Melissa Solorzano";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return aboutOg("es");
}
