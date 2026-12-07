import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/experiencia", "en");

export default function Page() {
  return <Home app="cv" lang="en" />;
}
