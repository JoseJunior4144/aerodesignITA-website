"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import fotoTopo from "../../../public/lev2015/vermelhinho.jpg";
import logoIta from "../../../public/logos/ita.svg";
import logoBranco from "../../../public/vaquinha/logo-aerobranco.png";
import styles from "./index.module.css";

// Só entram no menu as páginas prontas. Sobre, Competição, Galeria, Membros, Apoio/Patrocínio,
// Blog e Contato saíram em 18/12/2026 por estarem "Em construção" (o Blog nem tinha página).
// Voltam uma a uma, quando tiverem conteúdo: é só acrescentar a linha aqui.
const paginas = [{ href: "/", nome: "Início" }];

// Topo do site, como no de 2024: a foto da equipe ao fundo, o logo sobre a placa em camadas
// (laranja, amarela e azul) e, embaixo, a barra azul com o brasão do ITA e o menu.
export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className={styles.topo}>
      <div className={styles.faixaFoto}>
        <Image src={fotoTopo} alt="" fill priority sizes="100vw" placeholder="blur" className={styles.fundo} />
        <div className={styles.placa3}>
          <div className={styles.placa2}>
            <div className={styles.placa1}>
              <Link href="/" aria-label="AeroDesign ITA, página inicial">
                <Image src={logoBranco} alt="AeroDesign ITA" className={styles.logo} priority />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.barra}>
        <div className={styles.barraMiolo}>
          <a
            href="https://ita.br"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instituto Tecnológico de Aeronáutica"
            className={styles.ita}
          >
            <Image src={logoIta} alt="" className={styles.itaLogo} />
          </a>

          <nav aria-label="Páginas do site" className={styles.menu}>
            {paginas.map((pagina) => (
              <Link
                key={pagina.href}
                href={pagina.href}
                className={styles.link}
                aria-current={pathname === pagina.href ? "page" : undefined}
              >
                {pagina.nome}
              </Link>
            ))}
            {/* A campanha fica em pílula amarela, para se destacar das outras páginas. */}
            <Link href="/vaquinha" className={styles.destaque}>
              Vaquinha
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
