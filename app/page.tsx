import Compu from "@/components/compu/Compu";
import { projects, pia } from "@/lib/content";
import { stories } from "@/lib/stories";
import { getPortrait, getShot, getShots } from "@/lib/shots";

export default function Page() {
  const media = {
    projects: Object.fromEntries(projects.map((p) => [p.slug, {
      shots: getShots(p.slug),
      steps: (stories[p.slug]?.steps ?? []).map((s) => { const own = getShot(p.slug, s.shot); return own.src || !s.fallback ? own : getShot(p.slug, s.fallback); }),
    }])),
    pia: pia.screens.map((s) => getShot("pia", s.file)),
    portrait: getPortrait(),
  };
  return <Compu media={media} />;
}
