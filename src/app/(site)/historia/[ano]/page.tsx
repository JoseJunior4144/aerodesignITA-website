import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LinhasDeResultado } from "@/components/Resultados";
import { anos, capituloDoAno, fotosPorAno, momentosDoAno, videosPorAno } from "@/data/anos";
import { dataPorExtenso, postsDoAno } from "@/data/blog";
import { NO_AR } from "@/data/publicado";
import { resultadosEast, resultadosNacionais } from "@/data/resultados";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

// Uma página para cada ano em que o ITA esteve na competição: os resultados, o que aconteceu,
// as fotos, os vídeos e os posts do blog daquele ano. Tudo vem dos arquivos de src/data; para
// um ano ganhar conteúdo, basta acrescentar lá.

type Parametros = { params: { ano: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return anos.map((ano) => ({ ano: String(ano) }));
}

export function generateMetadata({ params }: Parametros): Metadata {
  const titulo = `${params.ano} | História | AeroDesign ITA`;
  const descricao = `A equipe de AeroDesign do ITA em ${params.ano}: os resultados na competição, as fotos e o que aconteceu naquele ano.`;

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/historia/${params.ano}` },
    openGraph: {
      title: titulo,
      description: descricao,
      url: `/historia/${params.ano}`,
      siteName: "AeroDesign ITA",
      locale: "pt_BR",
      type: "article",
    },
  };
}

export default function Ano({ params }: Parametros) {
  const ano = Number(params.ano);
  if (!anos.includes(ano)) notFound();

  const posicao = anos.indexOf(ano);
  const anterior = anos[posicao - 1];
  const seguinte = anos[posicao + 1];

  const capitulo = capituloDoAno(ano);
  const momentos = momentosDoAno(ano);
  const noBrasil = resultadosNacionais.filter((r) => r.ano === ano);
  const naEast = resultadosEast.filter((r) => r.ano === ano);
  const fotos = fotosPorAno[ano] ?? [];
  const videos = videosPorAno[ano] ?? [];
  // Os posts só aparecem com o blog no ar (src/data/publicado.ts).
  const posts = NO_AR.blog ? postsDoAno(ano) : [];

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>{ano}</h1>
          {capitulo && <p className={id.aberturaTexto}>{capitulo.titulo}</p>}
          <nav aria-label="Outros anos" className={id.indice}>
            {anterior && <Link href={`/historia/${anterior}`}>← {anterior}</Link>}
            <Link href={capitulo ? `/historia#${capitulo.id}` : "/historia"}>Linha do tempo</Link>
            {seguinte && <Link href={`/historia/${seguinte}`}>{seguinte} →</Link>}
          </nav>
        </div>
      </section>

      <section className={`${id.miolo} ${id.secao}`}>
        <div className={styles.competicoes}>
          <div>
            <h2 className={styles.competicao}>SAE Brasil AeroDesign</h2>
            <LinhasDeResultado resultados={noBrasil} />
          </div>

          {naEast.length > 0 && (
            <div>
              <h2 className={styles.competicao}>SAE Aero Design East</h2>
              <LinhasDeResultado resultados={naEast} naEast />
            </div>
          )}
        </div>
      </section>

      {momentos.map((momento) => (
        <section key={momento.titulo} className={`${id.miolo} ${id.secao}`}>
          <h2 className={id.secaoTitulo}>{momento.titulo}</h2>
          <div className={id.regua} />
          <p className={id.secaoTexto}>{momento.texto}</p>
          {momento.citacao && (
            <blockquote className={styles.citacao}>
              <p>“{momento.citacao.texto}”</p>
              <footer>{momento.citacao.fonte}</footer>
            </blockquote>
          )}
        </section>
      ))}

      {fotos.length > 0 && (
        <section className={`${id.miolo} ${id.secao}`}>
          <h2 className={id.secaoTitulo}>Fotos</h2>
          <div className={id.regua} />
          <div className={styles.fotos} data-uma={fotos.length === 1 ? "sim" : undefined}>
            {fotos.map((foto) => (
              <figure key={foto.src} className={id.figura}>
                <div className={id.foto}>
                  <Image
                    src={foto.src}
                    alt={foto.alt}
                    width={foto.largura}
                    height={foto.altura}
                    sizes="(min-width: 900px) 520px, 100vw"
                  />
                </div>
                <figcaption>{foto.legenda}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className={`${id.miolo} ${id.secao}`}>
          <h2 className={id.secaoTitulo}>Vídeos</h2>
          <div className={id.regua} />
          <ul className={styles.lista}>
            {videos.map((video) => (
              <li key={video.href}>
                <a href={video.href} target="_blank" rel="noopener noreferrer">
                  {video.titulo}
                </a>
                <span>no YouTube</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section className={`${id.miolo} ${id.secao}`}>
          <h2 className={id.secaoTitulo}>No blog em {ano}</h2>
          <div className={id.regua} />
          <ul className={styles.lista}>
            {[...posts].reverse().map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>{post.titulo}</Link>
                <span>{dataPorExtenso(post.data)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Ano anterior e ano seguinte" className={`${id.miolo} ${styles.vizinhos}`}>
        {anterior ? (
          <Link href={`/historia/${anterior}`} className={`${id.botao} ${id.botaoAzul}`}>
            ← {anterior}
          </Link>
        ) : (
          <span />
        )}
        {seguinte && (
          <Link href={`/historia/${seguinte}`} className={`${id.botao} ${id.botaoAzul}`}>
            {seguinte} →
          </Link>
        )}
      </nav>
    </main>
  );
}
