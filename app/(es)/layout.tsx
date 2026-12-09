import RootLayout, { rootMetadata } from "@/app/root-layout";

export { viewport } from "@/app/root-layout";
export const metadata = rootMetadata("es");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="es">{children}</RootLayout>;
}
