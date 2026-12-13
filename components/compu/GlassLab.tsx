"use client";
/* Álbum "liquid-glass" de Fotos. Se carga con import dinámico (ver Lab.tsx): el cuarto 3D no descarga la librería ni
   abre su contexto WebGL hasta que alguien abre uno de estos experimentos. El vidrio solo dobla lo que pinta el DOM,
   por eso cada experimento lleva su propio fondo en CSS (.gl-bg) en vez del lienzo de Fotos. */
import { useEffect, useState } from "react";
import { GlassButton, GlassActionButton, GlassSlideToConfirm, GlassButtonGroup, GlassButtonGroupItem, GlassTabs, GlassBadge, GlassCard } from "@/components/liquid-glass";
import RangeSlider from "@/components/liquid-glass/controls/RangeSlider";
import Switch from "@/components/liquid-glass/controls/Switch";
import GlassSelect from "@/components/liquid-glass/glass-select";
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverTitle, GlassPopoverDescription, GlassPopoverClose } from "@/components/liquid-glass/glass-popover";
import { GlassMenu, GlassMenuTrigger, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuLabel, GlassMenuGroup } from "@/components/liquid-glass/glass-menu";
import "../../app/tailwind.css"; /* Tailwind solo viaja con este chunk, no con todas las páginas */
import "./glass-lab.css";

type Lang = "es" | "en";
/* Fotos mete el escenario con una animación de escala (lab-pop, .6 s). La librería mide sus controles al montarse:
   si se montan encogidos, las etiquetas quedan angostas y salen cortadas ("En"). Se montan cuando la animación termina. */
function Late({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 700); return () => clearTimeout(t); }, []);
  return on ? <>{children}</> : null;
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Botones({ lang }: { lang: Lang }) {
  const es = lang === "es";
  return (
    <div className="gl-bg gl-sunset"><Late><div className="gl-col">
      <div className="gl-row">
        <GlassButton size="sm">{es ? "Pequeño" : "Small"}</GlassButton>
        <GlassButton>{es ? "Ver proyectos" : "See projects"}</GlassButton>
        <GlassButton size="lg">{es ? "Contacto" : "Contact"}</GlassButton>
        <GlassButton material="tinted" className="bg-[#fb9d9c] text-neutral-900">{es ? "Coral" : "Coral"}</GlassButton>
      </div>
      <GlassButtonGroup>
        <GlassButtonGroupItem>{es ? "Anterior" : "Previous"}</GlassButtonGroupItem>
        <GlassButtonGroupItem>{es ? "Hoy" : "Today"}</GlassButtonGroupItem>
        <GlassButtonGroupItem>{es ? "Siguiente" : "Next"}</GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassActionButton pendingLabel={es ? "Enviando" : "Sending"} successLabel={es ? "Enviado" : "Sent"} onAction={() => wait(1600)}>{es ? "Enviar" : "Send"}</GlassActionButton>
      <div className="gl-slide"><GlassSlideToConfirm size="md" onConfirm={() => wait(1200)}>{es ? "Deslizá para confirmar" : "Slide to confirm"}</GlassSlideToConfirm></div>
    </div></Late></div>
  );
}

function Controles({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [tab, setTab] = useState("proyectos"), [vol, setVol] = useState(60), [on, setOn] = useState(true), [speed, setSpeed] = useState<string | null>(null);
  return (
    <div className="gl-bg gl-mint"><Late><div className="gl-col gl-narrow">
      <div className="gl-row">
        <GlassTabs aria-label={es ? "Sección" : "Section"} value={tab} onValueChange={setTab}
          options={[{ value: "proyectos", label: es ? "Proyectos" : "Projects" }, { value: "sobre", label: es ? "Sobre mí" : "About" }, { value: "contacto", label: es ? "Contacto" : "Contact" }]} />
        <GlassBadge dotColor="#22c55e">{es ? "Libre" : "Open"}</GlassBadge>
      </div>
      <RangeSlider label={es ? "Volumen" : "Volume"} value={vol} onChange={setVol} />
      <Switch label={es ? "Notificaciones" : "Notifications"} description={es ? "Banners y sonidos" : "Banners and sounds"} checked={on} onChange={setOn} />
      <GlassSelect label={es ? "Entrega" : "Delivery"} placeholder={es ? "Elegí una velocidad" : "Pick a speed"} value={speed} onValueChange={setSpeed}
        options={[{ value: "std", label: es ? "Estándar" : "Standard" }, { value: "exp", label: es ? "Exprés" : "Express" }, { value: "now", label: es ? "Hoy mismo" : "Same day" }]} />
    </div></Late></div>
  );
}

function Capas({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const [live, setLive] = useState(false);
  return (
    <div className="gl-bg gl-plum"><Late><div className="gl-col">
      <div className="gl-row">
        <GlassPopover>
          <GlassPopoverTrigger>{es ? "Recuérdame" : "Remind me"}</GlassPopoverTrigger>
          <GlassPopoverContent>
            <GlassPopoverTitle>{es ? "Recordatorio" : "Reminder"}</GlassPopoverTitle>
            <GlassPopoverDescription>{es ? "Te aviso mañana a las 9:00." : "I'll ping you tomorrow at 9:00."}</GlassPopoverDescription>
            <GlassPopoverClose>{es ? "Listo" : "Done"}</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <GlassMenu>
          <GlassMenuTrigger>{es ? "Más" : "More"}</GlassMenuTrigger>
          <GlassMenuContent>
            <GlassMenuGroup>
              <GlassMenuLabel>{es ? "Proyecto" : "Project"}</GlassMenuLabel>
              <GlassMenuItem onSelect={() => {}}>{es ? "Abrir" : "Open"}</GlassMenuItem>
              <GlassMenuItem onSelect={() => {}}>{es ? "Duplicar" : "Duplicate"}</GlassMenuItem>
            </GlassMenuGroup>
            <GlassMenuSeparator />
            <GlassMenuItem destructive onSelect={() => {}}>{es ? "Eliminar" : "Delete"}</GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
      </div>
      <label className="gl-live"><input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} /> live</label>
      <div className="gl-dots" data-live={live}>
        {["#fcefb6", "#7b45e6", "#3ee0b0", "#ff6fb1"].map((c, i) => <i key={c} style={{ background: c, animationDelay: `${i * -0.5}s` }} />)}
        <GlassCard live={live} className="gl-card"><b>Melissa Solorzano</b><span>{es ? "Ingeniera de software" : "Software engineer"}</span></GlassCard>
      </div>
    </div></Late></div>
  );
}

export default function GlassLab({ id, lang }: { id: string; lang: Lang }) {
  return <div className="dark gl-root">{id === "botones" ? <Botones lang={lang} /> : id === "controles" ? <Controles lang={lang} /> : <Capas lang={lang} />}</div>;
}
