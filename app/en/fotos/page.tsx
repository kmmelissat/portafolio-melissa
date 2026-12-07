import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/fotos", "en");

export default function Page() {
  return <Home app="lab" lang="en" />;
}
