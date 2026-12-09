import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/contacto", "es");

export default function Page() {
  return <Home app="contact" lang="es" />;
}
