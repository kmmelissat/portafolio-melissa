"use client";
import { RoundedBox as Drei } from "@react-three/drei";
import type { ComponentProps } from "react";

/* mismo RoundedBox de drei, pero en pantallas táctiles con menos segmentos de curva y de bisel:
   cada caja recalcula normales (toCreasedNormals) y era ~20% del tiempo de armar la escena; a ese tamaño el borde no se nota */
const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
export const RoundedBox = (p: ComponentProps<typeof Drei>) => <Drei smoothness={coarse ? 2 : 4} bevelSegments={coarse ? 2 : 4} {...p} />;
