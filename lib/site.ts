/* Dominio del sitio: pon NEXT_PUBLIC_SITE_URL (ej. https://tudominio.com) en producción. En Vercel se usa el dominio de producción solo. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const site = {
  name: "Melissa Torres",
  title: "Melissa Torres | Desarrolladora Fullstack en El Salvador",
  description:
    "Portafolio de Melissa Torres, desarrolladora fullstack en El Salvador. Next.js, React, TypeScript, NestJS y Flutter: productos web y móviles como Propi, Boxful y Vogue El Salvador. Fullstack developer portfolio.",
  keywords: [
    "Melissa Torres", "Karla Melissa Torres Solorzano", "desarrolladora fullstack", "fullstack developer", "El Salvador",
    "portafolio", "portfolio", "Next.js", "React", "TypeScript", "NestJS", "Flutter", "desarrolladora web", "frontend developer",
    "Propi", "Boxful", "ESEN",
  ],
};
