import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { anosDoMomento } from "@/data/anos";
import { capitulos, type Foto } from "@/data/historia";
import { resultadosNacionais } from "@/data/resultados";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

const DESCRICAO =
  "A história da equipe de AeroDesign do ITA, de 2000 a 2026, contada pelos momentos de cada fase: as primeiras equipes, a era da Leviatã e a volta à classe Regular.";

export const metadata: Metadata = {
  title: "Nossa história | AeroDesign ITA",
  description: DESCRICAO,
  alternates: { canonical: "/historia" },
  openGraph: {
    title: "Nossa história | AeroDesign ITA",
    description: DESCRICAO,
    url: "/historia",
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
  },
};

function FotoDoMomento({ foto }: { foto: Foto }) {
  return (
    <figure className={`${id.figura} ${styles.momentoFoto}`}>
      <div className={id.foto}>
        <Image src={foto.src} alt={foto.alt} sizes="(min-width: 900px) 400px, 100vw" placeholder="blur" />
      </div>
      <figcaption>{foto.legenda}</figcaption>
    </figure>
  );
}

export default function Historia() {
  const primeiroAno = Math.min(...resultadosNacionais.map((r) => r.ano));

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Nossa história</h1>
          <p className={id.aberturaTexto}>
            Desde {primeiroAno} os alunos do ITA projetam, constroem e voam aviões na SAE Brasil AeroDesign.
          </p>
          <nav aria-label="Fases da história" className={id.indice}>
            {capitulos.map((capitulo) => (
              <a key={capitulo.id} href={`#${capitulo.id}`}>
                {capitulo.titulo}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {capitulos.map((capitulo) => (
        <section key={capitulo.id} id={capitulo.id} className={`${id.miolo} ${id.secao}`}>
          <p className={id.rotulo}>
            {capitulo.inicio} a {capitulo.fim}
          </p>
          <h2 className={id.secaoTitulo}>{capitulo.titulo}</h2>
          <div className={id.regua} />

          <ol className={styles.momentos}>
            {capitulo.momentos.map((momento) => (
              <li key={momento.ano + momento.titulo} className={styles.momento}>
                <p className={styles.momentoAno}>{momento.ano}</p>
                {/* Uma foto fica ao lado do texto; duas ficam lado a lado, embaixo dele. */}
                <div
                  className={styles.momentoCorpo}
                  data-fotos={momento.outraFoto ? "duas" : momento.foto ? "uma" : undefined}
                >
                  <div>
                    <h3 className={styles.momentoTitulo}>{momento.titulo}</h3>
                    <p className={styles.momentoTexto}>{momento.texto}</p>
                    {momento.citacao && (
                      <blockquote className={styles.citacao}>
                        <p>“{momento.citacao.texto}”</p>
                        <footer>{momento.citacao.fonte}</footer>
                      </blockquote>
                    )}
                    {/* Cada ano tem a página dele, com os resultados, mais fotos e os posts da época. */}
                    <p className={styles.maisSobre}>
                      {anosDoMomento(momento).map((ano) => (
                        <Link key={ano} href={`/historia/${ano}`}>
                          Mais sobre {ano}
                        </Link>
                      ))}
                      {momento.video && (
                        <a href={momento.video.href} target="_blank" rel="noopener noreferrer">
                          {momento.video.rotulo}
                        </a>
                      )}
                    </p>
                  </div>
                  {momento.foto && !momento.outraFoto && <FotoDoMomento foto={momento.foto} />}
                  {momento.foto && momento.outraFoto && (
                    <div className={styles.parDeFotos}>
                      <FotoDoMomento foto={momento.foto} />
                      <FotoDoMomento foto={momento.outraFoto} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Todas as conquistas</h2>
        <div className={id.regua} />
        <p className={id.secaoTexto}>
          Os títulos, os pódios, as menções honrosas e o resultado de cada equipe, ano a ano, estão em uma página
          só.
        </p>
        <div className={id.acoes}>
          <Link href="/conquistas" className={`${id.botao} ${id.botaoAzul}`}>
            Ver as conquistas
          </Link>
        </div>
      </section>

      <section className={`${id.miolo} ${id.nota}`}>
        <h2>De onde vêm estas informações</h2>
        <p>
          As colocações e as menções foram conferidas nos arquivos oficiais da SAE Brasil, do comitê técnico da
          competição e da SAE International. As histórias e as frases entre aspas vêm do site antigo da equipe, que
          ficou no ar de 2011 a 2018, e do relato de integrantes.
        </p>
      </section>
    </main>
  );
}
