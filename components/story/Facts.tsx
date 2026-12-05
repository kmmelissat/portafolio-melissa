"use client";
import { useLang } from "../Providers";
import Pending from "./Pending";
import type { Story } from "@/lib/stories";

export default function Facts({ facts }: { facts: Story["facts"] }) {
  const { lang } = useLang();
  return <dl className="facts">{facts.map((f) => <div key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value?.[lang]}{f.pending && <Pending>{f.pending}</Pending>}</dd></div>)}</dl>;
}
