import CampaignBar from "@/components/CampaignBar";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { inter, oswald, spaceGrotesk } from "@/fonts";
import id from "@/styles/identidade.module.css";

// Moldura das páginas do site: faixa da campanha, topo com a placa e o menu, e rodapé.
// As cores e as fontes da identidade são definidas aqui e valem para tudo o que vai dentro.
export default function SiteShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`${spaceGrotesk.variable} ${inter.variable} ${oswald.variable} ${id.site}`}>
      <CampaignBar />
      <NavBar />
      <div className={id.conteudo}>{children}</div>
      <Footer />
    </div>
  );
}
