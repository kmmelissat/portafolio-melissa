"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/content";
import { isEn, localize } from "@/lib/i18n";

const LangContext = createContext<{ lang: Lang; toggle: () => void }>({ lang: "es", toggle: () => {} });
export const useLang = () => useContext(LangContext);

/* El idioma lo dice la URL: /en/... es inglés, todo lo demás español. Así cada versión se puede compartir e indexar. */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(isEn(usePathname() ?? "/") ? "en" : "es");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const toggle = () => {
    const n: Lang = lang === "es" ? "en" : "es";
    history.replaceState(null, "", localize(location.pathname, n) + location.search);
    setLang(n);
  };
  return (
    <LangContext.Provider value={{ lang, toggle }}>
      {children}
    </LangContext.Provider>
  );
}
