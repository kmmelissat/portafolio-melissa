import { projectOg, projectOgSize } from "@/app/og-project";

export const size = projectOgSize;
export const contentType = "image/png";
export const alt = "Proyecto de Melissa Solorzano";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return projectOg((await params).slug, "es");
}
