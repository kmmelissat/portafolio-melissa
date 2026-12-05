import Home from "@/components/Home";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

export default function Page() {
  return <Home shots={projects.map((p) => getShots(p.slug))} />;
}
