import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EnvioDoComprovante from "@/components/vaquinha/EnvioDoComprovante";
import { arimo, oswald } from "@/fonts";
import { CAMINHO_DO_ENVIO, envioLigado } from "@/lib/comprovante";
import logoAzul from "../../../../public/vaquinha/logo-aeroazul.png";
import styles from "../page.module.css";
import local from "./page.module.css";

// A aba em que quem doou envia o comprovante e a turma. O arquivo vai para a tabela
// "Comprovantes de doação", no Notion da equipe, e não por e-mail: ver src/lib/comprovante.ts.

export const metadata: Metadata = {
  title: "Enviar comprovante | AeroDesign ITA",
  description: "Doou para a campanha Rumo ao mundial? Envie o comprovante do Pix e a sua turma do ITA.",
  alternates: { canonical: CAMINHO_DO_ENVIO },
  // Página de formulário: não precisa aparecer em busca.
  robots: { index: false },
};

export default function Comprovante() {
  return (
    <div className={`${arimo.variable} ${oswald.variable} ${styles.pagina}`}>
      <div className={styles.filete} />

      <header className={`${styles.miolo} ${styles.topo}`}>
        <Link href="/" aria-label="AeroDesign ITA, página inicial">
          <Image src={logoAzul} alt="AeroDesign ITA" className={styles.topoLogo} priority />
        </Link>
        <Link href="/vaquinha" className={styles.topoLink}>
          Voltar para a vaquinha
        </Link>
      </header>

      <main className={`${styles.miolo} ${local.envio}`}>
        <h1 className={styles.secaoTitulo}>Enviar comprovante</h1>
        <div className={styles.regua} />
        <p className={styles.secaoTexto}>
          Doou pelo Pix? Envie o comprovante e a sua turma. A equipe confere cada um antes de somar no{" "}
          <Link href="/vaquinha#turmas">ranking das turmas</Link>.
        </p>

        <EnvioDoComprovante
          ligado={envioLigado()}
          voltar="/vaquinha"
          classeDoBotao={`${styles.botao} ${styles.botaoAzul} ${styles.botaoLargo}`}
        />
      </main>
    </div>
  );
}
