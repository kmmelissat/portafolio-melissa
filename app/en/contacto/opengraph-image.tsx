import { contactOg } from "../../og-pages";
import { ogSize } from "../../og";

export const alt = "Contact Melissa Solorzano";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return contactOg("en");
}
