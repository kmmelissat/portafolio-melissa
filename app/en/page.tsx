import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/", "en");

export default function Page() {
  return <Home lang="en" />;
}
