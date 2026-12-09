import Simple from "@/components/Simple";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/simple", "es");

export default function Page() {
  return <Simple lang="es" />;
}
