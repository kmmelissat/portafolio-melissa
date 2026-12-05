import Home from "@/components/Home";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

export default function Page() {
  const all = projects.map((p) => getShots(p.slug));
  // primero las capturas que existen; los espacios vacíos completan los ocho lugares
  const covers = all.map((s) => s[0]), screens = all.flatMap((s) => s.slice(1));
  const floating = [...covers, ...screens].sort((a, b) => Number(!!b.src) - Number(!!a.src)).slice(0, 8);
  return <Home floating={floating} shots={all} />;
}
