import type { Metadata } from "next";
import "./tema/globals.css";
import { enderecoDoSite } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(enderecoDoSite),
  title: "AeroDesign ITA",
  description: "Equipe de aerodesign do ITA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
