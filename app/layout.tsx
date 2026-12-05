import "@fontsource-variable/archivo/standard.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import Shell from "@/components/Shell";

export const metadata = { title: "Melissa Torres | Fullstack Developer", description: "Portafolio de Melissa Torres, desarrolladora fullstack en El Salvador." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><Shell>{children}</Shell></body></html>;
}
