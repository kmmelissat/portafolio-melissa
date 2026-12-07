/* <img> optimizado: si la ruta es una JPG/PNG local conocida, pasa por next/image
   (AVIF/WebP, tamaños responsivos, lazy) con sus proporciones reales; si no
   (SVG, data URL, canvas), cae a un <img> normal. El tamaño visible lo sigue dando el CSS. */
import Image from "next/image";
import type { ComponentProps } from "react";
import sizes from "@/lib/img-sizes.json";

const dims: Record<string, number[]> = sizes;

type Props = Omit<ComponentProps<"img">, "src" | "width" | "height"> & { src: string; priority?: boolean; sizes?: string };

export default function Img({ src, alt = "", priority, sizes: sz = "(max-width: 768px) 100vw, 50vw", style, ...rest }: Props) {
  const d = dims[src];
  // eslint-disable-next-line @next/next/no-img-element
  if (!d) return <img src={src} alt={alt} style={style} {...rest} />;
  return <Image src={src} alt={alt} width={d[0]} height={d[1]} sizes={sz} priority={priority} style={style} {...rest} />;
}
