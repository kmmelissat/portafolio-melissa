import { photosOg } from "../../og-pages";
import { ogSize } from "../../og";

export const alt = "Photos: liquid glass experiments";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return photosOg("en");
}
