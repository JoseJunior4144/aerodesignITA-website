import CampaignBar from "@/components/CampaignBar";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { arimo, oswald } from "@/fonts";
import id from "@/styles/identidade.module.css";

// Moldura das páginas do site: faixa da campanha, cabeçalho com o menu e rodapé.
// As cores e as fontes da identidade são definidas aqui e valem para tudo o que vai dentro.
export default function SiteShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`${arimo.variable} ${oswald.variable} ${id.site}`}>
      <CampaignBar />
      <NavBar />
      <div className={id.conteudo}>{children}</div>
      <Footer />
    </div>
  );
}
