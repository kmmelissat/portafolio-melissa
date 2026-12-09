import { photosOg } from "@/app/og-pages";
import { ogSize } from "@/app/og";

export const alt = "Fotos: experimentos con vidrio líquido";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return photosOg("es");
}
