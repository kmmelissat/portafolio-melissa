import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/experiencia", "es");

export default function Page() {
  return <Home app="cv" lang="es" />;
}
