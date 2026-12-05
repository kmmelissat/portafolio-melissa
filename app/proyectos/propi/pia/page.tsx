import Pia from "@/components/Pia";
import { getShots, getDemo } from "@/lib/shots";

export default function Page() {
  return <Pia shots={getShots("pia")} demo={getDemo("pia")} />;
}
