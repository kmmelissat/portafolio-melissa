"use client";
/* Salidas de cada comando de la consola de CI/CD */
import { useEffect, useRef, useState } from "react";
import { stages, SHA, pods0, phases, rebuild, load, repos, shots, cmds, shown, type L } from "./cicd-data";
import type { copy } from "./cicd-data";
import Img from "@/components/Img";

type C = (typeof copy)["es"];
type Lang = "es" | "en";
export type W = { c: C; lang: Lang };

/* ───────── git push: el pipeline, con candados que hay que aprobar ───────── */
export function Push({ c, lang }: W) {
  const [run, setRun] = useState(0);
  const [cur, setCur] = useState(0);
  const [ok, setOk] = useState<Record<number, boolean>>({});
  const s = stages[cur], gated = cur < stages.length && !!s.gate && !ok[cur], done = cur >= stages.length;

  useEffect(() => {
    if (done || gated) return;
    const t = setTimeout(() => setCur((x) => x + 1), (s.secs || 6) * 100);
    return () => clearTimeout(t);
  }, [cur, gated, done, s, run]);

  return (
    <div className="tw">
      <p className="dim">{c.pushLead}</p>
      <p className="ln"><span className="gr">→</span> pull request #19 · <span className="am">{SHA}</span></p>
      {stages.map((st, i) => {
        const state = i < cur ? "ok" : i === cur && !done ? (gated ? "gate" : "run") : "wait";
        return (
          <div key={i} className={`stg ${state}`}>
            <span className="ico">{state === "ok" ? "✔" : state === "gate" ? "⏸" : state === "run" ? "●" : "○"}</span>
            <span className="job">{st.job}</span><span className="dim file">{st.file}</span><span className="dim note">{st.note[lang]}</span>
            <span className="t">{state === "ok" ? (st.secs ? `${st.secs}s` : "✓") : ""}</span>
            {state === "run" && <i className="prog" style={{ "--ms": `${(st.secs || 6) * 100}ms` } as React.CSSProperties} />}
            {state === "gate" && <p className="gateRow"><span className="am">{c.waiting} {st.gate}</span><button onClick={() => setOk((o) => ({ ...o, [cur]: true }))}>{c.approve} ⏎</button></p>}
          </div>
        );
      })}
      {done && <p className="ln win"><span className="gr">✔</span> ghcr.io/…/notifier:<span className="am">{SHA}</span> {c.done}. <button className="lnk" onClick={() => { setCur(0); setOk({}); setRun((r) => r + 1); }}>↻ {c.again}</button></p>}
    </div>
  );
}

/* ───────── kubectl get pods: mata uno y el controlador lo recrea ───────── */
type Pod = { name: string; kind: "deploy" | "sts"; restarts: number; age: string; st: "Running" | "Terminating" | "ContainerCreating" };
const suffix = (n: number) => ["x7k2p", "q9m4d", "b3t8w", "z5r1c", "h6v0n"][n % 5];
export function Pods({ c }: W) {
  const [pods, setPods] = useState<Pod[]>(pods0.map((p) => ({ ...p, st: "Running" })));
  const [events, setEvents] = useState<string[]>([]);
  const n = useRef(0);
  const kill = (name: string) => {
    const p = pods.find((x) => x.name === name)!;
    setEvents((e) => [...e, `$ kubectl -n notifier-dev delete pod ${name}`]);
    setPods((ps) => ps.map((x) => (x.name === name ? { ...x, st: "Terminating" } : x)));
    const next = p.kind === "sts" ? name : `${name.split("-").slice(0, -1).join("-")}-${suffix(n.current++)}`;
    setTimeout(() => { setPods((ps) => ps.map((x) => (x.name === name ? { ...x, name: next, st: "ContainerCreating", restarts: 0, age: "0s" } : x))); setEvents((e) => [...e, `→ ${next} ${c.recreated}`]); }, 1000);
    setTimeout(() => setPods((ps) => ps.map((x) => (x.name === next ? { ...x, st: "Running" } : x))), 2500);
  };
  return (
    <div className="tw">
      <p className="dim">{c.podsLead}</p>
      <div className="tbl pods">
        <p className="th"><span>NAME</span><span>READY</span><span>STATUS</span><span>RESTARTS</span><span>AGE</span><span /></p>
        {pods.map((p) => (
          <p key={p.name} className={`tr ${p.st}`}>
            <span className="nm">{p.name}</span><span>{p.st === "Running" ? "1/1" : "0/1"}</span>
            <span className={p.st === "Running" ? "gr" : p.st === "Terminating" ? "rd" : "am"}>{p.st === "Terminating" ? c.term : p.st === "ContainerCreating" ? c.creating : "Running"}</span>
            <span>{p.restarts}</span><span>{p.age}</span>
            <span><button className="kill" disabled={p.st !== "Running"} onClick={() => kill(p.name)} aria-label={`${c.kill} ${p.name}`}>☠ {c.kill}</button></span>
          </p>
        ))}
      </div>
      {events.map((e, i) => <p key={i} className="ln dim">{e}</p>)}
      <p className="dim small">{c.demo}</p>
    </div>
  );
}

/* ───────── incident: tres fases, números reales ───────── */
export function Incident({ c, lang }: W) {
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 60); return () => clearTimeout(t); }, []);
  const row = (label: string, val: (i: number) => string, w: (i: number) => number, tone: (i: number) => string) => (
    <div className="irow"><span className="il">{label}</span>{phases.map((p, i) => (
      <span key={p.id} className="ic"><i className={`bar ${tone(i)}`} style={{ "--w": go ? `${w(i)}%` : "0%", "--d": `${i * 160}ms` } as React.CSSProperties} /><b>{val(i)}</b></span>
    ))}</div>
  );
  return (
    <div className="tw">
      <p className="dim">{c.incLead}</p>
      <div className="inc">
        <div className="irow ih"><span className="il" />{phases.map((p, i) => <span key={p.id} className={`ic ph ${i === 1 ? "rd" : ""}`}>{p.name[lang]}</span>)}</div>
        <p className="isub">{c.ch1}</p>
        {row(c.sli, (i) => `${phases[i].email.sli}%`, (i) => phases[i].email.sli, (i) => (i === 1 ? "rd" : "gr"))}
        {row(c.p95, (i) => `${phases[i].email.p95.toFixed(2)} s`, (i) => (phases[i].email.p95 / 16.1) * 100, (i) => (i === 1 ? "rd" : "gr"))}
        {row(c.tries, (i) => phases[i].email.tries.toFixed(2), (i) => (phases[i].email.tries / 2) * 100, (i) => (i === 1 ? "am" : "gr"))}
        {row(c.failed, (i) => `${phases[i].email.bad}`, (i) => (phases[i].email.bad / 81) * 100, (i) => (i === 1 ? "rd" : "gr"))}
        <p className="isub">{c.ch2}</p>
        {row(c.sli, (i) => `${phases[i].internal.sli}%`, (i) => phases[i].internal.sli, () => "gr")}
        {row(c.p95, (i) => `${phases[i].internal.p95.toFixed(2)} s`, (i) => (phases[i].internal.p95 / 16.1) * 100, () => "gr")}
      </div>
      <div className="hyp"><p><span className="dim">{c.hyp}</span> {c.hypText}</p><p><span className="dim">{c.obs}</span> <span className="am">{c.obsText}</span></p><p className="gr">✔ {c.isolated}</p></div>
    </div>
  );
}

/* ───────── rebuild: gantt de la reconstrucción ───────── */
export function Rebuild({ c }: W) {
  const [run, setRun] = useState(0);
  const total = rebuild.reduce((a, r) => a + r.secs, 0);
  let at = 0;
  return (
    <div className="tw">
      <p className="dim">{c.rbLead}</p>
      <div className="gantt" key={run}>
        {rebuild.map((r) => { const left = (at / total) * 100; at += r.secs; return (
          <div key={r.id} className="grow"><span className="gl">{r.name}</span>
            <span className="gtrack"><i style={{ left: `${left}%`, width: `${(r.secs / total) * 100}%`, "--dl": `${(left / 100) * 4.2}s`, "--du": `${(r.secs / total) * 4.2}s` } as React.CSSProperties} /></span>
            <b>{r.show}</b></div>
        ); })}
      </div>
      <p className="ln"><span className="gr">✔</span> {c.rbTotal} · <button className="lnk" onClick={() => setRun((x) => x + 1)}>↻ {c.play}</button></p>
      <p className="dim small">{c.rbWait} {c.rbIp}</p>
    </div>
  );
}

/* ───────── load ───────── */
export function Load({ c }: W) {
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 60); return () => clearTimeout(t); }, []);
  return (
    <div className="tw">
      <p className="dim">{c.loadLead}</p>
      {load.map((r, i) => (
        <div key={r.rps} className="irow"><span className="il">{r.rps} req/s</span>
          <span className="ic wide"><i className="bar gr" style={{ "--w": go ? `${(r.p95 / 240) * 100}%` : "0%", "--d": `${i * 160}ms` } as React.CSSProperties} /><b>p95 {r.p95} ms</b><em className="dim">0 {c.errors}</em></span></div>
      ))}
      <p className="dim small">{c.loadNote}</p>
    </div>
  );
}

/* ───────── cost ───────── */
export function Cost({ c }: W) {
  const [h, setH] = useState(4), [v, setV] = useState(0);
  const target = h * 30 * 0.0752 + 8.4, from = useRef(0);
  useEffect(() => {
    const a = from.current, t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const k = Math.min((t - t0) / 400, 1); setV(a + (target - a) * (1 - (1 - k) ** 3)); if (k < 1) raf = requestAnimationFrame(tick); else from.current = target; };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target]);
  return (
    <div className="tw">
      <p className="dim">{c.costLead}</p>
      <label className="sl"><span>{h} {c.hours}</span><input type="range" min={0} max={24} value={h} onChange={(e) => setH(+e.target.value)} aria-label={c.hours} /></label>
      <p className="big am">US${v.toFixed(2)} <small>{c.month}</small></p>
      <div className="meter" role="img" aria-label={`${v.toFixed(0)} / 100`}><i style={{ width: `${Math.min(v, 100)}%` }} /><em>{c.cap} US$100</em></div>
      <p className="dim small">{c.fixedOff} US$8.40. {c.always} US$62.54, {c.why}</p>
    </div>
  );
}

/* ───────── evidence ───────── */
export function Evidence({ c, lang, open }: W & { open: (i: number) => void }) {
  return (
    <div className="tw">
      <p className="dim">{c.evLead}</p>
      <div className="sheet">{shots.map((s, i) => (
        <button key={s.file} onClick={() => open(i)} aria-label={s.cap[lang]} style={{ "--i": i } as React.CSSProperties}>
          <Img src={`/shots/cicd/${s.file}.jpg`} alt={s.cap[lang]} loading="lazy" /><span><b>{s.id}</b> {s.cap[lang]}</span>
        </button>
      ))}</div>
    </div>
  );
}

export function Repos({ c, lang }: W) {
  return <div className="tw"><p className="dim">{c.reposLead}</p>{repos.map((r) => <p key={r.name} className="rp"><span className="am">{r.name}</span><span className="dim">{r.d[lang]}</span></p>)}</div>;
}

export function About({ c, lang, role, period, did, stack }: W & { role: string; period: string; did: string[]; stack: string[] }) {
  return (
    <div className="tw">
      <p className="rp"><span className="dim">{c.aboutRole}</span><span>{role}</span></p>
      <p className="rp"><span className="dim">{c.aboutPeriod}</span><span>{period}</span></p>
      <p className="dim" style={{ marginTop: ".6rem" }}>{c.aboutWhat}</p>
      {did.map((d) => <p key={d} className="ln"><span className="gr">+</span> {d}</p>)}
      <p className="dim" style={{ marginTop: ".6rem" }}>{c.aboutStack}</p>
      <p className="tags">{stack.map((s) => <span key={s}>{s}</span>)}</p>
      <p className="dim small">{c.aboutNote}</p>
    </div>
  );
}

export function Help({ c, run }: { c: C; run: (k: (typeof cmds)[number]) => void }) {
  return <div className="tw"><p className="dim">{c.help}</p>{cmds.map((k) => <p key={k} className="rp"><button className="lnk am" onClick={() => run(k)}>{shown[k]}</button><span className="dim">{c.desc[k]}</span></p>)}</div>;
}
export type { L };
