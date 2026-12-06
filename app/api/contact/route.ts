/* Recibe el formulario de Contacto y lo manda a mi correo con Resend */
import { links } from "@/lib/content";

/* freno simple contra abuso: 5 envíos por IP cada 10 minutos (por instancia del servidor) */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (hits.size > 1000) hits.clear();
  hits.set(ip, [...recent, now]);
  return recent.length >= 5;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const line = (v: string) => v.replace(/[\r\n<>"]+/g, " ");

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return Response.json({ error: "invalid" }, { status: 400 });
  /* campo trampa: las personas no lo ven, los bots lo llenan */
  if (data.website) return Response.json({ ok: true });

  const name = line(clean(data.name, 80)), email = clean(data.email, 200);
  const subject = line(clean(data.subject, 150)), message = clean(data.message, 5000);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) || !subject || !message) return Response.json({ error: "invalid" }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error("Falta RESEND_API_KEY"); return Response.json({ error: "config" }, { status: 503 }); }
  if (limited(request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return Response.json({ error: "limit" }, { status: 429 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portafolio <onboarding@resend.dev>",
      to: [links.email],
      reply_to: email,
      subject: `[Portafolio] ${subject}`,
      text: `${message}\n\n—\n${name || "Sin nombre"} <${email}>`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);

  if (!res?.ok) { console.error("Resend falló", res?.status, await res?.text().catch(() => "")); return Response.json({ error: "send" }, { status: 502 }); }
  return Response.json({ ok: true });
}
