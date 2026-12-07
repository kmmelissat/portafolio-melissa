import type { Metadata } from "next";
import Home from "@/components/Home";

export const metadata: Metadata = {
  title: "Fotos: experimentos con vidrio líquido",
  description: "Experimentos interactivos de vidrio líquido con refracción real en WebGL2.",
  alternates: { canonical: "/fotos" },
};

export default function Page() {
  return <Home app="lab" />;
}
