import type { Metadata } from "next";
import Home from "@/components/Home";

export const metadata: Metadata = {
  title: "Experiencia",
  description: "Experiencia profesional de Melissa Torres como desarrolladora fullstack.",
  alternates: { canonical: "/experiencia" },
};

export default function Page() {
  return <Home app="cv" />;
}
