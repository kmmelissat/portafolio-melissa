import { contactOg } from "../og-pages";
import { ogSize } from "../og";

export const alt = "Contacto de Melissa Solorzano";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return contactOg("es");
}
