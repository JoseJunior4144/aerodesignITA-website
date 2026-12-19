"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NO_AR } from "@/data/publicado";
import fotoTopo from "../../../public/lev2015/vermelhinho.jpg";
import logoIta from "../../../public/logos/ita.svg";
import logoBranco from "../../../public/vaquinha/logo-aerobranco.png";
import styles from "./index.module.css";

// Só entram no menu as páginas prontas. Sobre, Competição, Membros e Contato seguem fora, "Em
// construção", desde 18/12/2026. Voltam uma a uma, quando tiverem conteúdo: é só acrescentar a
// linha aqui.
const paginas = [
  { href: "/", nome: "Início" },
  { href: "/historia", nome: "História" },
  { href: "/conquistas", nome: "Conquistas" },
  { href: "/galeria", nome: "Galeria" },
  // Blog e Patrocínio entram quando forem liberados em src/data/publicado.ts.
  ...(NO_AR.blog ? [{ href: "/blog", nome: "Blog" }] : []),
  ...(NO_AR.patrocinio ? [{ href: "/patrocinio", nome: "Patrocínio" }] : []),
];

// Topo do site, como no de 2024: a foto da equipe ao fundo, o logo sobre a placa em camadas
// (laranja, amarela e azul) e, embaixo, a barra azul com o brasão do ITA e o menu.
export default function NavBar() {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);

  // No celular o menu abre e fecha pelo botão; ao trocar de página ele se recolhe.
  useEffect(() => {
    setAberto(false);
  }, [pathname]);

  // Uma página de dentro (/historia/2015, /blog/vitoria) acende a aba da seção dela.
  const naPagina = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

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
        {/* Em tela larga fica tudo na mesma linha. No celular as páginas não cabem: ficam o
            brasão, a vaquinha e o botão "Menu", que abre a lista de páginas embaixo. */}
        <nav aria-label="Páginas do site" className={styles.barraMiolo}>
          <a
            href="https://ita.br"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instituto Tecnológico de Aeronáutica"
            className={styles.ita}
          >
            <Image src={logoIta} alt="" className={styles.itaLogo} />
          </a>

          <div id="menu-do-site" className={styles.menu} data-aberto={aberto ? "sim" : undefined}>
            {paginas.map((pagina) => (
              <Link
                key={pagina.href}
                href={pagina.href}
                className={styles.link}
                aria-current={naPagina(pagina.href) ? "page" : undefined}
              >
                {pagina.nome}
              </Link>
            ))}
          </div>

          {/* A campanha fica em pílula amarela, para se destacar das outras páginas. */}
          <Link href="/vaquinha" className={styles.destaque}>
            Vaquinha
          </Link>

          <button
            type="button"
            className={styles.botaoMenu}
            aria-expanded={aberto}
            aria-controls="menu-do-site"
            onClick={() => setAberto((estava) => !estava)}
          >
            Menu
            <span aria-hidden="true" className={styles.seta} />
          </button>
        </nav>
      </div>
    </header>
  );
}
