import Pia from "@/components/Pia";
import { pia } from "@/lib/content";
import { getShot } from "@/lib/shots";

export default function Page() {
  return <Pia shots={pia.screens.map((x) => getShot("pia", x.file))} />;
}
