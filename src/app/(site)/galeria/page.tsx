import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { capas } from "@/data/anos";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

const DESCRICAO =
  "Uma foto de cada ano da equipe de AeroDesign do ITA, dos aviões de 2000 aos de hoje. Cada foto leva à página daquele ano.";

export const metadata: Metadata = {
  title: "Galeria | AeroDesign ITA",
  description: DESCRICAO,
  alternates: { canonical: "/galeria" },
  openGraph: {
    title: "Galeria | AeroDesign ITA",
    description: DESCRICAO,
    url: "/galeria",
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
  },
};

// A galeria é enxuta de propósito: uma foto por ano, a primeira de cada lista de
// src/data/anos.ts. O acervo completo de fotos fica no Drive da equipe, não aqui.
export default function Galeria() {
  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Galeria</h1>
          <p className={id.aberturaTexto}>Uma foto de cada ano. Toque em uma delas para abrir o ano.</p>
        </div>
      </section>

      <section className={`${id.miolo} ${id.secao} ${id.secaoFinal}`}>
        <ul className={styles.grade}>
          {[...capas].reverse().map(({ ano, foto }) => (
            <li key={ano}>
              <Link href={`/historia/${ano}`} className={styles.capa}>
                <span className={styles.moldura}>
                  <Image
                    src={foto.src}
                    alt={foto.alt}
                    width={foto.largura}
                    height={foto.altura}
                    sizes="(min-width: 1000px) 340px, (min-width: 640px) 50vw, 100vw"
                  />
                  <span className={styles.ano}>{ano}</span>
                </span>
                <span className={styles.legenda}>{foto.legenda}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
