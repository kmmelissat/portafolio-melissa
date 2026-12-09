import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/sobre-mi", "es");

export default function Page() {
  return <Home app="about" lang="es" />;
}
