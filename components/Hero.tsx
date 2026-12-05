"use client";
import { useEffect, useRef, useState } from "react";
import { useSite, T } from "@/components/Shell";
import { useDevice } from "@/hooks/useDevice";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { ui, buildWords } from "@/lib/content";

export default function Hero() {
  const { lang, ready } = useSite();
  const { reduced } = useDevice();
  const [i, setI] = useState(0);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ready || reduced) return;
    const t = setInterval(() => setI((v) => (v + 1) % buildWords.length), 3200);
    return () => clearInterval(t);
  }, [ready, reduced]);

  useGSAP(() => {
    if (!ready || reduced || !word.current) return;
    const split = new SplitText(word.current, { type: "chars" });
    gsap.from(split.chars, { yPercent: 110, duration: 0.7, stagger: 0.025, ease: "power4.out" });
    return () => split.revert();
  }, { dependencies: [i, lang, ready, reduced], revertOnUpdate: true });

  return (
    <section className="hero">
      <p className="eyebrow">Melissa Torres · {ui.role[lang]} · {ui.place[lang]}</p>
      <h1 className="headline" aria-label={`${ui.build[lang]} ${buildWords.map((w) => w[lang]).join(", ")}`}>
        <span aria-hidden>{ui.build[lang]}</span>
        <span aria-hidden className="swap"><span key={`${lang}-${i}`} ref={word}>{buildWords[i][lang]}</span></span>
      </h1>
      <p className="lede">{ui.contactText[lang]}</p>
      <div className="actions">
        <T href="/proyectos" label={ui.work[lang]}>{ui.work[lang]}</T>
        <T href="/contacto" label={ui.contact[lang]}>{ui.contact[lang]}</T>
      </div>
    </section>
  );
}
