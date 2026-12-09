import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Umami from "@/components/Umami";
import Providers from "@/components/Providers";
import { links } from "@/lib/content";
import { site, siteUrl } from "@/lib/site";
import type { Lang } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

/* Hay dos layouts raíz, (es)/layout.tsx y en/layout.tsx, para que <html lang> salga bien desde el servidor.
   Los dos usan esto; cambiar de idioma con el botón no navega (history.replaceState), así que el cuarto 3D no se recarga. */
const base: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  keywords: site.keywords,
  applicationName: site.name,
  authors: [{ name: "Melissa Solorzano", url: siteUrl }],
  creator: "Melissa Solorzano",
  openGraph: {
    type: "website", url: "/", siteName: `${site.name} · Portafolio`, title: site.title, description: site.description,
    locale: "es_SV", alternateLocale: ["en_US"],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f6f5f6" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person", "@id": `${siteUrl}/#person`, name: "Melissa Solorzano", alternateName: ["Karla Melissa Torres Solorzano", "Melissa Torres"],
      jobTitle: "Fullstack Developer", url: siteUrl, image: `${siteUrl}/melissa.jpg`,
      address: { "@type": "PostalAddress", addressCountry: "SV" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "Escuela Superior de Economía y Negocios (ESEN)" },
      knowsAbout: ["Next.js", "React", "TypeScript", "NestJS", "PostgreSQL", "Flutter", "Tailwind CSS", "Desarrollo web fullstack", "Fullstack web development"],
      sameAs: [links.github, links.linkedin],
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, alternateName: "Melissa Solorzano · Portfolio", name: `${site.name} · Portafolio`, inLanguage: ["es", "en"], publisher: { "@id": `${siteUrl}/#person` } },
  ],
};

export const rootMetadata = (lang: Lang): Metadata => {
  if (lang === "es") return base;
  const home = pageMeta("/", "en"), title = home.title as { absolute: string }, description = home.description!;
  return {
    ...base,
    title: { default: title.absolute, template: `%s | ${site.name}` },
    description,
    openGraph: { ...base.openGraph, url: "/en", title: title.absolute, description, locale: "en_US", alternateLocale: ["es_SV"] },
    twitter: { ...base.twitter, title: title.absolute, description },
  };
};

export default function RootLayout({ children, lang }: { children: React.ReactNode; lang: Lang }) {
  return (
    <html lang={lang} className={geist.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
        <Umami />
      </body>
    </html>
  );
}
