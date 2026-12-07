import type { Metadata } from "next";
import Home from "@/components/Home";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbele a Melissa Torres para proyectos o colaboraciones.",
  alternates: { canonical: "/contacto" },
};

export default function Page() {
  return <Home app="contact" />;
}
