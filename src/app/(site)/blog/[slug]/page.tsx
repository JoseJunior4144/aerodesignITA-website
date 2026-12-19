import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { anos } from "@/data/anos";
import { anoDoPost, dataPorExtenso, posts } from "@/data/blog";
import { NO_AR } from "@/data/publicado";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

type Parametros = { params: { slug: string } };

export const dynamicParams = false;

// Com o blog fora do ar (src/data/publicado.ts) nenhum post é gerado, e todo endereço dá 404.
export function generateStaticParams() {
  return NO_AR.blog ? posts.map((post) => ({ slug: post.slug })) : [];
}

export function generateMetadata({ params }: Parametros): Metadata {
  const post = posts.find((p) => p.slug === params.slug);
  if (!post) return {};

  const titulo = `${post.titulo} | Blog | AeroDesign ITA`;

  return {
    title: titulo,
    description: post.resumo,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: titulo,
      description: post.resumo,
      url: `/blog/${post.slug}`,
      siteName: "AeroDesign ITA",
      locale: "pt_BR",
      type: "article",
      publishedTime: post.data,
      ...(post.capa && {
        images: [{ url: post.capa.src, width: post.capa.largura, height: post.capa.altura }],
      }),
    },
  };
}

export default function PostDoBlog({ params }: Parametros) {
  const indice = posts.findIndex((p) => p.slug === params.slug);
  if (!NO_AR.blog || indice < 0) notFound();

  // A lista vai do mais novo para o mais antigo.
  const post = posts[indice];
  const maisNovo = posts[indice - 1];
  const maisAntigo = posts[indice + 1];
  const ano = anoDoPost(post);

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={`${id.aberturaTitulo} ${styles.titulo}`}>{post.titulo}</h1>
          <p className={id.aberturaTexto}>{dataPorExtenso(post.data)}</p>
        </div>
      </section>

      {/* O corpo vem de src/data/blog.json, que a conversão do WordPress já deixou em HTML simples
          (parágrafo, lista, link, negrito, imagem), sem script nem estilo. */}
      <article className={`${id.miolo} ${styles.corpo}`} dangerouslySetInnerHTML={{ __html: post.html }} />

      <section className={`${id.miolo} ${styles.origem}`}>
        <p>
          Publicado no blog antigo da equipe, em{" "}
          <a href={post.enderecoAntigo} target="_blank" rel="noopener noreferrer">
            aerodesignita.wordpress.com
          </a>
          .
        </p>
        {anos.includes(ano) && (
          <p>
            <Link href={`/historia/${ano}`}>Mais sobre {ano}</Link>
          </p>
        )}
      </section>

      <nav aria-label="Outros posts" className={`${id.miolo} ${styles.vizinhos}`}>
        {maisAntigo ? (
          <Link href={`/blog/${maisAntigo.slug}`} className={styles.vizinho}>
            <span>← Post anterior</span>
            <strong>{maisAntigo.titulo}</strong>
          </Link>
        ) : (
          <span />
        )}
        {maisNovo ? (
          <Link href={`/blog/${maisNovo.slug}`} className={styles.vizinho} data-lado="direito">
            <span>Post seguinte →</span>
            <strong>{maisNovo.titulo}</strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <div className={`${id.miolo} ${styles.todos}`}>
        <Link href="/blog" className={`${id.botao} ${id.botaoAzul}`}>
          Todos os posts
        </Link>
      </div>
    </main>
  );
}
