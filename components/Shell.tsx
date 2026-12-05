"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig, useMotionValue, useSpring, useScroll } from "motion/react";
import Lenis from "lenis";
import { ui, Lang } from "@/lib/content";

type Ctx = { lang: Lang; go: (href: string, label: string) => void; ready: boolean };
const C = createContext<Ctx>({ lang: "es", go: () => {}, ready: false });
export const useSite = () => useContext(C);

export function T({ href, label, className, children, ...rest }: { href: string; label: string; className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  const { go } = useSite();
  return <Link href={href} className={className} {...rest} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(href, label); }}>{children}</Link>;
}

function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { damping: 28, stiffness: 300 }), sy = useSpring(y, { damping: 28, stiffness: 300 });
  const [big, setBig] = useState(false);
  useEffect(() => {
    const m = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setBig(!!(e.target as Element).closest("a,button,input")); };
    window.addEventListener("pointermove", m); return () => window.removeEventListener("pointermove", m);
  }, [x, y]);
  return <motion.div className="cursor" aria-hidden style={{ x: sx, y: sy }}><motion.span animate={{ scale: big ? 3.2 : 1 }} /></motion.div>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("es");
  const [intro, setIntro] = useState(true);
  const [curtain, setCurtain] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const router = useRouter(), pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    try { const l = localStorage.getItem("lang"); if (l === "en") setLang("en"); } catch {}
    const t = setTimeout(() => setIntro(false), 1900);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) lenis.current = new Lenis({ autoRaf: true, lerp: 0.085 });
    return () => { clearTimeout(t); lenis.current?.destroy(); };
  }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem("lang", lang); } catch {} }, [lang]);
  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    const t = setTimeout(() => setCurtain(null), 250); return () => clearTimeout(t);
  }, [pathname]);

  const go = (href: string, label: string) => {
    setMenu(false);
    if (href === pathname) return;
    setCurtain(label);
    setTimeout(() => router.push(href), 650);
  };
  const nav = [["/", ui.home], ["/proyectos", ui.work], ["/sobre-mi", ui.about], ["/experiencia", ui.cv], ["/contacto", ui.contact]] as const;
  const ease = [0.76, 0, 0.24, 1] as const;

  return (
    <C.Provider value={{ lang, go, ready: !intro }}>
      <MotionConfig reducedMotion="user">
        <Cursor />
        <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
        <header>
          <T href="/" label="Melissa" className="logo">M.T.</T>
          <nav className={menu ? "open" : ""}>
            {nav.map(([h, l]) => <T key={h} href={h} label={l[lang]} className={pathname === h ? "on" : ""}>{l[lang]}</T>)}
          </nav>
          <div>
            <button onClick={() => setLang(lang === "es" ? "en" : "es")}>{lang === "es" ? "EN" : "ES"}</button>
            <button className="burger" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "✕" : "Menú"}</button>
          </div>
        </header>
        <main key={pathname}>{children}</main>
        <AnimatePresence>
          {curtain && (
            <motion.div className="curtain" key="c" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.65, ease }}>
              <motion.span initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}>{curtain}</motion.span>
            </motion.div>
          )}
          {intro && (
            <motion.div className="curtain intro" key="i" exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 1, ease }}>
              <div className="mask"><motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease }}>Melissa Torres</motion.span></div>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.7, ease }} />
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </C.Provider>
  );
}
