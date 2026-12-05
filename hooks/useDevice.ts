"use client";
import { useEffect, useState } from "react";

export type Quality = "off" | "low" | "high";

/* Preferencia de movimiento y nivel de calidad para los efectos pesados */
export function useDevice() {
  const [device, setDevice] = useState<{ reduced: boolean; quality: Quality }>({ reduced: false, quality: "off" });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(max-width: 800px), (pointer: coarse)");
    const update = () => {
      const weak = small.matches || (navigator.hardwareConcurrency || 4) <= 4;
      setDevice({ reduced: motion.matches, quality: motion.matches ? "off" : weak ? "low" : "high" });
    };
    update();
    motion.addEventListener("change", update); small.addEventListener("change", update);
    return () => { motion.removeEventListener("change", update); small.removeEventListener("change", update); };
  }, []);
  return device;
}
