import { aboutOg } from "../../og-pages";
import { ogSize } from "../../og";

export const alt = "About Melissa Solorzano";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return aboutOg("en");
}
