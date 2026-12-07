"use client";
import { ALBUMS, usePlayer } from "./music";

const Prev = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>;
const Next = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>;
const Play = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden><path d="M7 4v16l13-8z" /></svg>;
const Pause = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
const Bulb = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3z" /></svg>;

/* controles: anterior, play/pausa, siguiente (y luces en el cuarto) */
export function Controls({ es, lights }: { es: boolean; lights?: boolean }) {
  const p = usePlayer();
  return (
    <div className="pCtl">
      <button onClick={p.prev} aria-label={es ? "Álbum anterior" : "Previous album"}><Prev /></button>
      <button onClick={p.toggle} aria-label={p.playing ? (es ? "Pausar" : "Pause") : (es ? "Reproducir" : "Play")}>{p.playing ? <Pause /> : <Play />}</button>
      <button onClick={p.next} aria-label={es ? "Siguiente álbum" : "Next album"}><Next /></button>
      {lights && <button onClick={p.toggleLights} aria-pressed={p.lights} aria-label={es ? "Luces" : "Lights"} className={p.lights ? "lit" : ""}><Bulb /></button>}
    </div>
  );
}

/* globito del tocadiscos: lo posiciona el Turntable en cada cuadro */
export function TurntableTip({ show }: { show: boolean }) {
  const { tip, playing, album } = usePlayer(), a = ALBUMS[album];
  return (
    <div id="ttTip" className="ttAnchor" hidden={!show} aria-hidden>
      <div className={`ttTip ${playing ? "playing" : ""}`}>
        <small>{playing ? `♪ ${a.title} · sonando` : `💿 ${a.title}`}</small>
        <span>{tip ?? (playing ? "Toca la funda para cambiar" : "Toca el disco para escuchar")}</span>
      </div>
    </div>
  );
}
