import { photosOg } from "../../../og-pages";
import { ogSize } from "../../../og";

export const alt = "Liquid glass experiment";
export const size = ogSize;
export const contentType = "image/png";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return photosOg("en", (await params).slug);
}
