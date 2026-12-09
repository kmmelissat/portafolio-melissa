import { create } from "zustand";
import { track } from "@/lib/track";

/* música del tocadiscos: toca /compu/music/<src> si el álbum lo tiene; si no, un pad suave sintetizado */

export type Album = { id: string; src?: string; img?: string; title: string; bg: string[]; ink: string; disc: string; vinyl: string; chords: number[][] };

const C = [261.63, 329.63, 392], Am = [220, 261.63, 329.63], F = [174.61, 220, 261.63], G = [196, 246.94, 293.66];
const D = [293.66, 369.99, 440], Em = [164.81, 196, 246.94], Bm = [246.94, 293.66, 369.99], A = [220, 277.18, 329.63];

const ALL: Album[] = [
  { id: "debut", src: "Taylor Swift - Tim McGraw (Official Instrumental).mp3", img: "/compu/debut-timmcgr.jpg", title: "Taylor Swift", bg: [], ink: "#fff", disc: "#3f8f8a", vinyl: "#7cc6bd", chords: [G, D, Em, C] },
  { id: "lover", src: "Taylor Swift - Lover (Instrumental).mp3", img: "/compu/lover.jpg", title: "Lover", bg: [], ink: "#fff", disc: "#d9729d", vinyl: "#f58ab8", chords: [C, Am, F, G] },
  { id: "red", src: "Taylor Swift - Red (Instrumental).mp3", img: "/compu/red.jpg", title: "Red", bg: ["#f3e9dd", "#b81d2a", "#6e0f18"], ink: "#b81d2a", disc: "#b81d2a", vinyl: "#e04556", chords: [D, A, Bm, G] },
  { id: "showgirl", src: "Taylor Swift - The Fate Of Ophelia (Official Instrumental).mp3", img: "/compu/showgirl.jpg", title: "The Life of a Showgirl", bg: [], ink: "#fff", disc: "#e0703a", vinyl: "#f2a25c", chords: [Am, F, C, G] },
];

/* en orden de era; empieza en Lover */
const ERA = ["debut", "fearless", "red", "1989", "lover", "folklore", "midnights", "showgirl"];
export const ALBUMS = [...ALL].sort((a, b) => Number(!a.src) - Number(!b.src) || ERA.indexOf(a.id) - ERA.indexOf(b.id));
export const START = ALBUMS.findIndex((a) => a.id === "lover");

/* portada dibujada para los álbumes sin imagen (img) */
export function paintCover(x: CanvasRenderingContext2D, a: Album, s = 512) {
  const g = x.createLinearGradient(0, 0, s * 0.3, s); a.bg.forEach((c, i) => g.addColorStop(i / (a.bg.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, s, s);
  x.filter = "blur(18px)"; x.globalAlpha = 0.35;
  for (let i = 0; i < 14; i++) { x.fillStyle = a.bg[i % a.bg.length]; x.beginPath(); x.ellipse(((i * 137) % s), ((i * 251) % s), 40 + (i % 5) * 25, 30 + (i % 3) * 20, i, 0, 7); x.fill(); }
  x.filter = "none"; x.globalAlpha = 1;
  x.fillStyle = a.ink; x.textAlign = "left"; x.font = `italic ${s * 0.11}px Georgia, serif`; x.fillText(a.title, s * 0.07, s * 0.9);
}

const gestures = ["pointerdown", "keydown", "touchstart"] as const;
let ctx: AudioContext | null = null, pad: { stop: () => void } | null = null, token = 0;

function synth(a: Album) {
  ctx ??= new AudioContext();
  const c = ctx, out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
  out.gain.linearRampToValueAtTime(0.08, c.currentTime + 1.2);
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; lp.connect(out);
  let alive = true, step = 0, voices: OscillatorNode[] = [];
  const play = () => {
    if (!alive) return;
    voices.forEach((o) => o.stop(c.currentTime + 0.3));
    voices = a.chords[step++ % a.chords.length].flatMap((f) => [f, f / 2].map((hz, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = i ? "sine" : "triangle"; o.frequency.value = hz;
      g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.25, c.currentTime + 0.4); g.gain.linearRampToValueAtTime(0.15, c.currentTime + 2.2);
      o.connect(g).connect(lp); o.start(); return o;
    }));
    setTimeout(play, 2400);
  };
  play();
  return { stop: () => { alive = false; out.gain.linearRampToValueAtTime(0, c.currentTime + 0.4); voices.forEach((o) => o.stop(c.currentTime + 0.5)); } };
}

let src: { stop: () => void } | null = null;
const buffers: Record<string, Promise<AudioBuffer>> = {};

/* descarga y decodifica la canción entera: suena desde memoria en el hilo de audio,
   así no se traba aunque la escena 3D tenga ocupado al navegador o la red esté lenta */
function load(a: Album) {
  ctx ??= new AudioContext();
  const c = ctx;
  return (buffers[a.id] ??= fetch(`/compu/music/${encodeURIComponent(a.src!)}`)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then((b) => c.decodeAudioData(b))
    .catch((e) => { delete buffers[a.id]; throw e; }));
}

export function stopMusic() {
  token++; pad?.stop(); pad = null; src?.stop(); src = null;
}

export function playAlbum(a: Album) {
  stopMusic();
  const t = token;
  /* iOS solo deja sonar si el contexto se reanuda DENTRO del toque (antes de esperar la descarga), y ni así suena con el switch de silencio puesto
     a menos que la sesión de audio sea "playback" */
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  if (nav.audioSession) nav.audioSession.type = "playback";
  ctx ??= new AudioContext(); ctx.resume().catch(() => {});
  if (!a.src) { pad = synth(a); return; }
  load(a).then((buf) => {
    if (t !== token) return;
    const c = ctx!, g = c.createGain(), n = c.createBufferSource();
    n.buffer = buf; n.loop = true; n.connect(g).connect(c.destination);
    // entra suave en vez de golpear a volumen completo
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.2);
    n.start();
    src = { stop: () => { const now = c.currentTime; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.3); n.stop(now + 0.35); } };
    // el navegador no deja sonar sin un gesto: arranca con el primer clic, toque o tecla
    if (c.state !== "running") {
      const go = () => { gestures.forEach((e) => removeEventListener(e, go, true)); c.resume(); };
      gestures.forEach((e) => addEventListener(e, go, { capture: true }));
    }
  }).catch(() => { if (t === token) pad = synth(a); });
  // precarga la siguiente para que el cambio de disco sea inmediato
  const i = ALBUMS.indexOf(a), nx = ALBUMS[(i + 1) % ALBUMS.length];
  if (nx.src) load(nx).catch(() => {});
}

/* portada como URL para usarla en HTML (widget y controles) */
const urls: Record<string, string> = {};
export function coverURL(a: Album) {
  if (a.img) return a.img;
  if (!urls[a.id]) { const c = document.createElement("canvas"); c.width = c.height = 256; paintCover(c.getContext("2d")!, a, 256); urls[a.id] = c.toDataURL(); }
  return urls[a.id];
}

/* estado compartido: luces del cuarto, tocadiscos 3D, controles del cuarto y widget de la compu/cel */
type Player = { tip: string | null; setTip: (t: string | null) => void; playing: boolean; album: number; lights: boolean; lamp: boolean; neon: boolean; toggleLamp: () => void; toggleNeon: () => void; toggle: () => void; next: () => void; prev: () => void; toggleLights: () => void };
export const usePlayer = create<Player>((set) => ({
  tip: null, setTip: (tip) => set({ tip }),
  playing: false, album: START, lights: true, lamp: true, neon: true,
  toggleLamp: () => set((s) => ({ lamp: !s.lamp })),
  toggleNeon: () => set((s) => ({ neon: !s.neon })),
  toggle: () => set((s) => { track("musica", { accion: s.playing ? "pausa" : "play" }); return { playing: !s.playing }; }),
  next: () => set((s) => (track("musica", { accion: "siguiente" }), { album: (s.album + 1) % ALBUMS.length, playing: true })),
  prev: () => set((s) => ({ album: (s.album + ALBUMS.length - 1) % ALBUMS.length, playing: true })),
  toggleLights: () => set((s) => { track("luces", { on: !s.lights }); return { lights: !s.lights }; }),
}));
usePlayer.subscribe((s, old) => {
  if (s.playing === old.playing && s.album === old.album) return;
  if (s.playing) playAlbum(ALBUMS[s.album]); else stopMusic();
});

/* arranca en silencio (playing: false); solo suena si el usuario la prende. Se llama una vez cuando monta la escena */
let booted = false;
export function bootMusic() { if (booted) return; booted = true; const s = usePlayer.getState(); if (s.playing) playAlbum(ALBUMS[s.album]); }
