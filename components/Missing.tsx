"use client";
import Link from "next/link";
import { useLang } from "./Providers";
import { ui } from "@/lib/content";

export default function Missing() {
  const { lang } = useLang();
  return <main className="page"><h1>{ui.notFound[lang]}</h1><Link className="pill" href="/">{ui.home[lang]}</Link></main>;
}
