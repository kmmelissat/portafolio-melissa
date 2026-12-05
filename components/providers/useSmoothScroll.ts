"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useDevice } from "@/hooks/useDevice";

/* Lenis y ScrollTrigger comparten un único reloj: el ticker de GSAP */
export function useSmoothScroll() {
  const ref = useRef<Lenis | null>(null);
  const { reduced } = useDevice();
  useEffect(() => {
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085 });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    ref.current = lenis;
    return () => { gsap.ticker.remove(raf); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); ref.current = null; };
  }, [reduced]);
  return ref;
}
