import { Unbounded, Geist } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import Shell from "@/components/Shell";

const display = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });
const body = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata = { title: "Melissa Torres | Fullstack Developer", description: "Portafolio de Melissa Torres, desarrolladora fullstack en El Salvador." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${display.variable} ${body.variable}`}><body><Shell>{children}</Shell></body></html>;
}
