import { photosOg } from "../../og-pages";
import { ogSize } from "../../og";

export const alt = "Experimento de vidrio líquido";
export const size = ogSize;
export const contentType = "image/png";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return photosOg("es", (await params).slug);
}
