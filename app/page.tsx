import Home from "@/components/Home";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

export default function Page() {
  const all = projects.map((p) => getShots(p.slug));
  // cinco portadas cerca y tres pantallas más lejos
  const floating = [...all.map((s) => s[0]), all[2][1], all[3][1], all[4][1]];
  return <Home floating={floating} first={all[0]} />;
}
