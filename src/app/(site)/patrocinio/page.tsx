import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GRUPOS, apoiadoresDoGrupo } from "@/data/apoiadores";
import { abertura, contato, formasDeApoiar } from "@/data/patrocinio";
import { NO_AR } from "@/data/publicado";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

const DESCRICAO =
  "Quem patrocina e apoia a equipe de AeroDesign do ITA, o que cada apoio é, e como a sua empresa pode apoiar: patrocínio, materiais, serviços e doações.";

export const metadata: Metadata = {
  title: "Apoio e patrocínio | AeroDesign ITA",
  description: DESCRICAO,
  alternates: { canonical: "/patrocinio" },
  openGraph: {
    title: "Apoio e patrocínio | AeroDesign ITA",
    description: DESCRICAO,
    url: "/patrocinio",
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
  },
};

export default function Patrocinio() {
  if (!NO_AR.patrocinio) notFound();

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Apoio e patrocínio</h1>
          <p className={id.aberturaTexto}>{abertura}</p>
        </div>
      </section>

      {/* Cada apoiador vem de src/data/apoiadores.ts: logo, o que o apoio é e o site. O logo e o
          endereço abrem o site dele. A linha tem âncora (/patrocinio#itaex), usada pelos logos da home. */}
      <section className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Quem apoia a nossa missão</h2>
        <div className={id.regua} />

        {GRUPOS.map((grupo) => (
          <div key={grupo} className={styles.grupo}>
            <h3 className={id.rotulo}>{grupo}</h3>
            <ul className={styles.apoiadores}>
              {apoiadoresDoGrupo(grupo).map((apoiador) => (
                <li
                  key={apoiador.id}
                  id={apoiador.id}
                  className={styles.apoiador}
                  data-principal={apoiador.principal ? "sim" : undefined}
                >
                  <div className={styles.logos}>
                    {apoiador.logos.map((logo, i) => {
                      const site = apoiador.sites[i] ?? apoiador.sites[0];
                      const imagem = (
                        <Image
                          src={logo.src}
                          alt={logo.alt}
                          sizes="300px"
                          className={styles.logo}
                          data-comprido={logo.comprido ? "sim" : undefined}
                        />
                      );

                      return site ? (
                        <a
                          key={logo.alt}
                          href={site.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${logo.alt}: abrir o site`}
                        >
                          {imagem}
                        </a>
                      ) : (
                        <span key={logo.alt}>{imagem}</span>
                      );
                    })}
                  </div>

                  <div className={styles.sobre}>
                    {apoiador.principal && <p className={styles.principal}>Patrocinadora principal</p>}
                    <h4 className={styles.nome}>{apoiador.nome}</h4>
                    <p>{apoiador.texto}</p>
                    {apoiador.sites.length > 0 && (
                      <p className={styles.sites}>
                        {apoiador.sites.map((site) => (
                          <a key={site.href} href={site.href} target="_blank" rel="noopener noreferrer">
                            {site.rotulo}
                          </a>
                        ))}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Como apoiar</h2>
        <div className={id.regua} />

        <div className={styles.formas}>
          {formasDeApoiar.map((forma) => (
            <article key={forma.titulo} className={styles.forma}>
              <h3 className={styles.formaTitulo}>{forma.titulo}</h3>
              {forma.texto.map((paragrafo) => (
                <p key={paragrafo}>{paragrafo}</p>
              ))}
              {forma.acao.href.startsWith("/") ? (
                <Link href={forma.acao.href} className={`${id.botao} ${id.botaoAzul} ${styles.acao}`}>
                  {forma.acao.rotulo}
                </Link>
              ) : (
                <a href={forma.acao.href} className={`${id.botao} ${id.botaoAzul} ${styles.acao}`}>
                  {forma.acao.rotulo}
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className={`${id.miolo} ${id.secao} ${id.secaoFinal}`}>
        <h2 className={id.secaoTitulo}>Fale com a gente</h2>
        <div className={id.regua} />
        <p className={id.secaoTexto}>
          Escreva para{" "}
          <a href={`mailto:${contato}`} className={styles.email}>
            {contato}
          </a>
          .
        </p>
      </section>
    </main>
  );
}
