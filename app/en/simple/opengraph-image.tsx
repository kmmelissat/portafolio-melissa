import { simpleOg } from "../../og-pages";
import { ogSize } from "../../og";

export const alt = "Melissa Solorzano, fullstack developer: projects, resume and contact";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return simpleOg("en");
}
