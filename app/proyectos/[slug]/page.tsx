import { notFound } from "next/navigation";
import Case from "@/components/Case";
import StoryPage from "@/components/story/StoryPage";
import { projects, pia as piaData } from "@/lib/content";
import { stories } from "@/lib/stories";
import { getShot, getShots } from "@/lib/shots";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  const story = stories[slug];
  if (!story) return <Case slug={slug} shots={getShots(slug)} />;
  return <StoryPage slug={slug} hero={getShot(slug, story.hero.shot)} shots={story.steps.map((s) => { const own = getShot(slug, s.shot); return own.src || !s.fallback ? own : getShot(slug, s.fallback); })} pia={story.feature === "pia" ? piaData.screens.map((x) => getShot("pia", x.file)) : []} />;
}
