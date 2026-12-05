"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { useLang } from "../../Providers";
import { storyUi as u } from "@/lib/stories";

/* El mismo teléfono pasa de publicación a tienda. Todo es ilustrativo. */
export default function PunchPhone() {
  const { lang } = useLang();
  const [v, setV] = useState(0);
  const [pay, setPay] = useState<"cash" | "digital">("cash");
  const phone = useRef<HTMLDivElement>(null);
  const run = useRef<{ stop: () => void } | null>(null);
  const reduced = useReducedMotion();
  const go = (to: number) => {
    run.current?.stop();
    if (reduced) return setV(to);
    run.current = animate(v, to, { duration: 1.1, ease: [0.65, 0, 0.35, 1], onUpdate: setV });
  };
  useEffect(() => () => run.current?.stop(), []);
  const store = v > 0.6;
  return (
    <div className="phoneWrap">
      <div className={`phone ${store ? "isStore" : ""}`} ref={phone} style={{ "--v": v } as React.CSSProperties}>
        <div className="pHead"><i aria-hidden /><span>{u.user[lang]}</span><em>{store ? u.store[lang] : u.post[lang]}</em></div>
        <div className="pPhoto" aria-hidden><div className="bag"><i /></div></div>
        <div className="pBody">
          <strong className="pName">{u.product[lang]}</strong>
          <div className="pSwap">
            <div className="asPost" aria-hidden={store}>
              <p>{u.caption[lang]}</p>
              <ul><li>{u.ask1[lang]}</li><li>{u.ask2[lang]}</li><li>{u.ask3[lang]}</li></ul>
            </div>
            <div className="asStore" aria-hidden={!store} inert={!store}>
              <b className="price">$18.00</b>
              <span className="payLabel">{u.pay[lang]}</span>
              <div className="pays" role="group" aria-label={u.pay[lang]}>
                {(["cash", "digital"] as const).map((k) => <button key={k} aria-pressed={pay === k} onClick={() => setPay(k)}>{u[k][lang]}</button>)}
              </div>
              <span className="order">{u.order[lang]}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="scrub">
        <button onClick={() => go(0)}>{u.post[lang]}</button>
        <input type="range" min={0} max={100} value={Math.round(v * 100)} onChange={(e) => { run.current?.stop(); setV(+e.target.value / 100); }} aria-label={`${u.post[lang]} → ${u.store[lang]}`} />
        <button onClick={() => go(1)}>{u.store[lang]}</button>
      </div>
    </div>
  );
}
