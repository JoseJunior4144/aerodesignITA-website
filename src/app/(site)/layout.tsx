import CampaignBar from "@/components/CampaignBar";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";

// Moldura das páginas do site (menu e rodapé). A página da vaquinha fica fora
// deste grupo porque tem cabeçalho próprio, pensado para o celular.
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <CampaignBar />
      <NavBar />
      {children}
      <Footer />
    </>
  );
}
