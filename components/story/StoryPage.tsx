"use client";
import { useLang } from "../Providers";
import StoryHero from "./StoryHero";
import Facts from "./Facts";
import Tour from "./Tour";
import Highlight from "./Highlight";
import NextProject from "./NextProject";
import PunchPhone from "./moments/PunchPhone";
import { projects } from "@/lib/content";
import { stories, storyUi } from "@/lib/stories";
import type { Shot } from "@/lib/shots";

const moments = { punch: PunchPhone };
const kickers: Record<string, keyof typeof storyUi> = { punch: "formerly" };

export default function StoryPage({ slug, hero, shots }: { slug: string; hero: Shot; shots: Shot[] }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === slug)!, s = stories[slug];
  const Moment = moments[s.moment], kicker = kickers[slug];
  return (
    <main className={`story story-${slug}`} style={{ "--brand": s.theme.brand, "--brand-ink": s.theme.ink, "--story-bg": s.theme.bg } as React.CSSProperties}>
      <StoryHero project={p} layout={s.hero.layout} shot={hero} kicker={kicker && storyUi[kicker][lang]} />
      <Facts facts={s.facts} />
      <Tour title={s.tourTitle[lang]} name={p.name} steps={s.steps} shots={shots} />
      <Highlight title={storyUi.momentTitle[lang]} text={storyUi.momentText[lang]} note={storyUi.illustrative[lang]}><Moment /></Highlight>
      <NextProject slug={slug} />
    </main>
  );
}
