import Simple from "@/components/Simple";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/simple", "en");

export default function Page() {
  return <Simple lang="en" />;
}
