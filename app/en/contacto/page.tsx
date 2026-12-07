import Home from "@/components/Home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/contacto", "en");

export default function Page() {
  return <Home app="contact" lang="en" />;
}
