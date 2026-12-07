import type { Metadata } from "next";
import Home from "@/components/Home";

export const metadata: Metadata = {
  title: "Sobre mí",
  description: "Quién es Melissa Torres, desarrolladora fullstack en El Salvador.",
  alternates: { canonical: "/sobre-mi" },
};

export default function Page() {
  return <Home app="about" />;
}
