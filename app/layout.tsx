import { Geist } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata = { title: "Melissa Torres | Fullstack Developer", description: "Portafolio de Melissa Torres, desarrolladora fullstack en El Salvador." };

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f6f5f6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={geist.variable}><body><Providers>{children}</Providers></body></html>;
}
