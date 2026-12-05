import Work from "@/components/Work";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

export default function Page() {
  return <Work shots={projects.map((p) => getShots(p.slug))} />;
}
