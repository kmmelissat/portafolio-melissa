import "./not-found.css";
import type { Metadata } from "next";
import NotFoundFix from "@/components/NotFoundFix";

/* 404 para todo el sitio. Con dos layouts raíz (es/en) no hay uno común, y esta página se genera una sola vez
   sin saber la URL: un script de una línea pone el idioma (las rutas /en son inglés) y muestra la ruta buscada.
   No usa globals.css (tema oscuro del sitio). suppressHydrationWarning: React no debe deshacer lo que puso el script. Lleva noindex */
export const metadata: Metadata = { title: "404 · Melissa Solorzano", robots: { index: false } };

const pick = `if(/^\\/en(\\/|$)/.test(location.pathname))document.documentElement.lang="en"`;

const Folder = () => (
  <svg className="nfIcon" viewBox="0 0 112 88" aria-hidden>
    <path d="M6 14a8 8 0 0 1 8-8h26l10 10h48a8 8 0 0 1 8 8v8H6z" fill="#f7b3b2" />
    <rect x="6" y="24" width="100" height="58" rx="9" fill="#fb9d9c" />
    <path d="M47 44a9 9 0 1 1 13 8c-3 1.6-4 3-4 6" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <circle cx="56" cy="69" r="3.6" fill="#fff" />
  </svg>
);

export default function GlobalNotFound() {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pick }} />
      </head>
      <body>
        <main className="nf">
          <div className="nfPaper a" aria-hidden />
          <div className="nfPaper b" aria-hidden />
          <section className="nfWin" aria-labelledby="nfTitle">
            <div className="nfBar" aria-hidden><i /><i /><i /><span>Finder</span></div>
            <div className="nfBody">
              <Folder />
              <div className="nfCode" aria-hidden>404</div>
              <h1 id="nfTitle">
                <span data-es>No encontré esa página</span>
                <span lang="en">I couldn&apos;t find that page</span>
              </h1>
              <p data-es>Busqué en todas las carpetas. Quizás la moví a la papelera o el enlace tiene un error.</p>
              <p lang="en">I looked in every folder. Maybe I moved it to the trash, or the link has a typo.</p>
              <code className="nfPath" id="nfPath" suppressHydrationWarning />
              <nav className="nfActions" data-es aria-label="Atajos">
                <a href="/">Volver al cuarto</a>
                <a href="/simple">Versión rápida</a>
                <a href="/contacto">Escribirme</a>
              </nav>
              <nav className="nfActions" lang="en" aria-label="Shortcuts">
                <a href="/en">Back to the room</a>
                <a href="/en/simple">Quick version</a>
                <a href="/en/contacto">Write to me</a>
              </nav>
            </div>
          </section>
        </main>
        <NotFoundFix />
      </body>
    </html>
  );
}
