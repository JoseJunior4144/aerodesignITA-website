import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GRUPOS } from "@/data/apoiadores";
import { carregaApoiadores } from "@/data/apoiadoresDoSite";
import { NIVEIS, abertura, contato, formasDeApoiar, nivelInclui } from "@/data/patrocinio";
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

// A lista de apoiadores pode vir do Notion (src/data/apoiadoresDoSite.ts): a página é refeita, no
// máximo, a cada dez minutos.
export const revalidate = 600;

export default async function Patrocinio() {
  if (!NO_AR.patrocinio) notFound();

  const apoiadores = await carregaApoiadores();

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Apoio e patrocínio</h1>
          <p className={id.aberturaTexto}>{abertura}</p>
        </div>
      </section>

      {/* Cada apoiador traz o logo, o que o apoio é e o site. O logo e o endereço abrem o site
          dele. A linha tem âncora (/patrocinio#itaex), usada pelos logos da home. */}
      <section className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Quem apoia a nossa missão</h2>
        <div className={id.regua} />

        {GRUPOS.filter((grupo) => apoiadores.some((apoiador) => apoiador.grupo === grupo)).map((grupo) => (
          <div key={grupo} className={styles.grupo}>
            <h3 className={id.rotulo}>{grupo}</h3>
            <ul className={styles.apoiadores}>
              {apoiadores
                .filter((apoiador) => apoiador.grupo === grupo)
                .map((apoiador) => (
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
              {forma.contrapartidas && (
                <table className={styles.niveis}>
                  <caption>O que cada nível de patrocínio dá</caption>
                  <thead>
                    <tr>
                      <th scope="col">Contrapartida</th>
                      {NIVEIS.map((nivel) => (
                        <th key={nivel} scope="col">
                          {nivel}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {forma.contrapartidas.map((contrapartida) => (
                      <tr key={contrapartida.texto}>
                        <th scope="row">{contrapartida.texto}</th>
                        {NIVEIS.map((nivel) => (
                          <td key={nivel}>
                            {/* A marca é um desenho; o "sim" ou "não" fica para quem usa leitor de tela. */}
                            {nivelInclui(nivel, contrapartida) ? (
                              <span className={styles.marca}>
                                <span className={styles.soLeitor}>sim</span>
                              </span>
                            ) : (
                              <span className={styles.soLeitor}>não</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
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
