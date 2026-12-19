"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logoAzul from "../../../public/vaquinha/logo-aeroazul.png";
import styles from "./index.module.css";

// Só entram no menu as páginas prontas. Sobre, Competição, Galeria, Membros, Apoio/Patrocínio,
// Blog e Contato saíram em 18/12/2026 por estarem "Em construção" (o Blog nem tinha página).
// Voltam uma a uma, quando tiverem conteúdo: é só acrescentar a linha aqui.
const paginas = [{ href: "/", nome: "Início" }];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className={styles.topo}>
      <div className={styles.miolo}>
        <Link href="/" aria-label="AeroDesign ITA, página inicial" className={styles.marca}>
          <Image src={logoAzul} alt="AeroDesign ITA" className={styles.logo} priority />
        </Link>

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
    </header>
  );
}
