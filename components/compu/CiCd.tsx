"use client";
/* CI/CD y observabilidad como una consola de operaciones: escribes (o tocas) un comando y responde con datos reales */
import { useEffect, useRef, useState } from "react";
import { JetBrains_Mono } from "next/font/google";
import { useLang } from "../Providers";
import { projects } from "@/lib/content";
import { alias, cmds, shown, copy, shots, tools, type Cmd } from "./cicd-data";
import { Push, Pods, Incident, Rebuild, Load, Cost, Evidence, Repos, About, Help } from "./cicd-widgets";
import "./cicd.css";
import Img from "@/components/Img";

const mono = JetBrains_Mono({ subsets: ["latin"], preload: false, variable: "--cd-mono" });
type Block = { id: number; text: string; cmd: Cmd | null };

export default function CiCd() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "cicd")!;
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [light, setLight] = useState<number | null>(null);
  const out = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), id = useRef(0), timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const exec = (text: string) => {
    const key = text.trim().toLowerCase();
    if (!key) return;
    const cmd = alias[key] ?? null;
    if (cmd === "clear") { setBlocks([]); return; }
    setBlocks((b) => [...b, { id: id.current++, text: text.trim(), cmd }]);
  };
  const submit = () => { exec(input); setInput(""); };

  /* al tocar un comando se "escribe" solo y luego corre */
  const typeRun = (text: string) => {
    if (typing) return;
    setTyping(true); setInput(""); let i = 0;
    timer.current = setInterval(() => {
      i++; setInput(text.slice(0, i));
      if (i >= text.length) { clearInterval(timer.current!); setTimeout(() => { exec(text); setInput(""); setTyping(false); }, 220); }
    }, 38);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  /* arranque: el banner y la lista de comandos ya están; corre `help` y `git push` no, para no gastar atención */
  useEffect(() => { const t = setTimeout(() => setBlocks([{ id: id.current++, text: "help", cmd: "help" }]), 500); return () => clearTimeout(t); }, []);

  /* la salida nueva se muestra desde su primera línea */
  useEffect(() => {
    const el = out.current?.querySelector<HTMLElement>(".blk:last-child");
    if (el && out.current) out.current.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });
  }, [blocks.length]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submit();
    if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(alias).concat(cmds.map((k) => shown[k])).find((k) => input && k.startsWith(input.toLowerCase())); if (m) setInput(m); }
    if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setBlocks([]); }
  };

  const view = (b: Block) => {
    const w = { c, lang };
    switch (b.cmd) {
      case "help": return <Help c={c} run={(k) => typeRun(shown[k])} />;
      case "push": return <Push {...w} />;
      case "pods": return <Pods {...w} />;
      case "incident": return <Incident {...w} />;
      case "rebuild": return <Rebuild {...w} />;
      case "load": return <Load {...w} />;
      case "cost": return <Cost {...w} />;
      case "evidence": return <Evidence {...w} open={setLight} />;
      case "repos": return <Repos {...w} />;
      case "about": return <About {...w} role={p.role[lang]} period={p.period[lang]} did={p.did.map((d) => d[lang])} stack={tools} />;
      default: return <div className="tw"><p className="rd">zsh: {c.unknown} <button className="lnk am" onClick={() => typeRun("help")}>help</button></p></div>;
    }
  };

  return (
    <div className={`pv cd ${mono.variable}`} onKeyDown={(e) => { if (e.key === "Escape") setLight(null); }}>
      <header className="cdBar"><span className="dot" aria-hidden /><span>{c.user}</span><span className="dim">· northcentralus · {c.title}</span></header>

      <div className="cdOut" ref={out} onClick={(e) => { if (!(e.target as HTMLElement).closest("button,input,a") && window.getSelection()?.isCollapsed !== false) field.current?.focus({ preventScroll: true }); }}>
        <div className="cdBanner">
          <pre aria-hidden>{String.raw`  ┌─ PR ─▶ CI ─▶ imagen ─▶ terraform ─▶ dev ─▶ prod`}</pre>
          <h1>{c.banner}</h1>
          {c.boot.map((l) => <p key={l} className="dim">{l}</p>)}
        </div>
        {blocks.map((b) => (
          <section key={b.id} className="blk">
            <p className="echo"><span className="ps">{c.user.split("@")[0]}<i>❯</i></span> {b.text}</p>
            {view(b)}
          </section>
        ))}
        <div className="spacer" aria-hidden />
      </div>

      <footer className="cdDock">
        <div className="cdChips" aria-label={c.hint}>{cmds.map((k) => <button key={k} onClick={() => typeRun(shown[k])} disabled={typing}>{shown[k]}</button>)}</div>
        <label className="cdPrompt"><span className="ps">{c.user.split("@")[0]}<i>❯</i></span>
          <input ref={field} value={input} onChange={(e) => !typing && setInput(e.target.value)} onKeyDown={onKey} placeholder={c.placeholder} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="terminal" />
          <button onClick={submit} disabled={typing || !input.trim()} aria-label="enter">⏎</button></label>
      </footer>

      {light !== null && <div className="cdLight" role="dialog" aria-modal="true" onClick={() => setLight(null)}>
        <Img src={`/shots/cicd/${shots[light].file}.jpg`} alt={shots[light].cap[lang]} />
        <p><b>{shots[light].id}</b> {shots[light].cap[lang]}</p>
        <button autoFocus onClick={() => setLight(null)} aria-label={c.close}>✕</button>
      </div>}
    </div>
  );
}
