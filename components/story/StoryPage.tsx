"use client";
import { useLang } from "../Providers";
import StoryHero from "./StoryHero";
import Facts from "./Facts";
import Tour from "./Tour";
import Highlight from "./Highlight";
import NextProject from "./NextProject";
import PiaBlock from "./PiaBlock";
import PunchPhone from "./moments/PunchPhone";
import LoanBug from "./moments/LoanBug";
import { projects } from "@/lib/content";
import { stories, storyUi } from "@/lib/stories";
import type { Shot } from "@/lib/shots";

const moments = { punch: PunchPhone, bug: LoanBug };
const kickers: Record<string, keyof typeof storyUi> = { punch: "formerly" };

export default function StoryPage({ slug, hero, shots, demo }: { slug: string; hero: Shot; shots: Shot[]; demo: string | null }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === slug)!, s = stories[slug];
  const Moment = moments[s.moment], kicker = kickers[slug];
  return (
    <main className={`story story-${slug}`} style={{ "--brand": s.theme.brand, "--brand-ink": s.theme.ink, "--story-bg": s.theme.bg, "--hero-bg": s.theme.heroBg ?? s.theme.brand, "--hero-ink": s.theme.heroInk ?? s.theme.ink } as React.CSSProperties}>
      <StoryHero project={p} layout={s.hero.layout} shot={hero} kicker={kicker && storyUi[kicker][lang]} />
      <Facts facts={s.facts} />
      <Tour title={s.tourTitle[lang]} name={p.name} steps={s.steps} shots={shots} />
      <Highlight title={s.momentTitle[lang]} text={s.momentText[lang]} note={s.momentNote[lang]}><Moment /></Highlight>
      {s.feature === "pia" && <PiaBlock demo={demo} />}
      <NextProject slug={slug} />
    </main>
  );
}
