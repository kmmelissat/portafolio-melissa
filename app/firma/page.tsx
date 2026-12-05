import Lab from "@/components/lab/Lab";
import { getShots } from "@/lib/shots";

export default function Page() {
  const s = getShots("propi");
  return <Lab a={s[0].src!} b={s[1].src!} />;
}
