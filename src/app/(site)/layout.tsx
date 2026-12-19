import SiteShell from "@/components/SiteShell";

// As páginas deste grupo ganham a moldura do site (faixa da campanha, menu e rodapé).
// A página da vaquinha fica fora dele porque tem cabeçalho próprio.
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SiteShell>{children}</SiteShell>;
}
