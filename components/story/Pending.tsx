"use client";
import { useLang } from "../Providers";
import { storyUi } from "@/lib/stories";
import type { T } from "@/lib/content";

export default function Pending({ children }: { children: T }) {
  const { lang } = useLang();
  return <span className="todo"><b>{storyUi.pending[lang]}</b>{children[lang]}</span>;
}
