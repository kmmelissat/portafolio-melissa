"use client";
import { useEffect, useState } from "react";
import { ALBUMS, coverURL, usePlayer } from "./music";
import { Controls } from "./Player";
import Img from "@/components/Img";

/* clima real de San Salvador (open-meteo.com, sin clave) */
const api = "https://api.open-meteo.com/v1/forecast?latitude=13.69&longitude=-89.22&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FEl_Salvador&forecast_days=1";
type Weather = { t: number; code: number; day: boolean; max: number; min: number };

function sky(code: number, day: boolean): [string, string] {
  if (code === 0) return [day ? "☀️" : "🌙", "Despejado"];
  if (code <= 2) return [day ? "🌤️" : "☁️", "Algo nublado"];
  if (code <= 48) return ["☁️", "Nublado"];
  if (code >= 95) return ["⛈️", "Tormenta"];
  return ["🌧️", "Lluvia"];
}

export default function Widgets() {
  const [now, setNow] = useState<Date | null>(null);
  const [w, setW] = useState<Weather | null>(null);
  const { album, playing } = usePlayer(), a = ALBUMS[album];
  useEffect(() => {
    setNow(new Date());
    const stop = new AbortController();
    fetch(api, { signal: stop.signal, referrerPolicy: "no-referrer" }).then((r) => r.json()).then((d) => setW({ t: d.current.temperature_2m, code: d.current.weather_code, day: !!d.current.is_day, max: d.daily.temperature_2m_max[0], min: d.daily.temperature_2m_min[0] })).catch(() => {});
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => { stop.abort(); clearInterval(id); };
  }, []);

  const y = now?.getFullYear() ?? 0, m = now?.getMonth() ?? 0;
  const blanks = now ? (new Date(y, m, 1).getDay() + 6) % 7 : 0, days = now ? new Date(y, m + 1, 0).getDate() : 0;
  const [icon, label] = w ? sky(w.code, w.day) : ["⛅", "Cargando"];

  return (
    <div className="widgets">
      <article className={`widget music ${playing ? "on" : ""}`}>
        {/* fondo: la misma portada, difuminada */}
        <div className="mBg" style={{ backgroundImage: `url("${coverURL(a)}")` }} aria-hidden />
        <Img src={coverURL(a)} alt={`Portada del álbum ${a.title}`} />
        <div className="mBars" aria-label={playing ? "Sonando" : "En pausa"}><i /><i /><i /><i /></div>
        <div className="mInfo"><strong>{a.title}</strong><span>Taylor Swift</span></div>
        <Controls es />
      </article>
      <article className="widget weather">
        <strong>San Salvador ➤</strong>
        <p>{w ? `${Math.round(w.t)}°` : "--°"}</p>
        <div><span aria-hidden>{icon}</span><span>{label}</span><span>{w ? `Máx.: ${Math.round(w.max)}° Mín.: ${Math.round(w.min)}°` : " "}</span></div>
      </article>
      <article className="widget calendar">
        <strong>{now?.toLocaleDateString("es", { month: "long" })}</strong>
        <div className="grid">
          {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <b key={i}>{d}</b>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === now?.getDate() ? "today" : ""}>{i + 1}</span>)}
        </div>
      </article>
    </div>
  );
}
