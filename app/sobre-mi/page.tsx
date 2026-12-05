import About from "@/components/About";
import { getPortrait } from "@/lib/shots";

export default function Page() {
  return <About portrait={getPortrait()} />;
}
