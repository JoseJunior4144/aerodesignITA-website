import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { anoDoPost, dataPorExtenso, posts } from "@/data/blog";
import { NO_AR } from "@/data/publicado";
import id from "@/styles/identidade.module.css";
import styles from "./page.module.css";

const DESCRICAO =
  "O blog que a equipe de AeroDesign do ITA manteve de 2011 a 2018: competições, idas à SAE Aero Design East, bastidores e a série Resgate Histórico.";

// Com o blog fora do ar (src/data/publicado.ts) a rota mostra "página não encontrada", e o
// cabeçalho da página não pode anunciar o blog: fica vazio, com o noindex do próprio Next.
export const metadata: Metadata = NO_AR.blog
  ? {
      title: "Blog | AeroDesign ITA",
      description: DESCRICAO,
      alternates: { canonical: "/blog" },
      openGraph: {
        title: "Blog | AeroDesign ITA",
        description: DESCRICAO,
        url: "/blog",
        siteName: "AeroDesign ITA",
        locale: "pt_BR",
        type: "website",
      },
    }
  : {};

export default function Blog() {
  if (!NO_AR.blog) notFound();

  const anos = Array.from(new Set(posts.map(anoDoPost))).sort((a, b) => b - a);
  const primeiro = anos[anos.length - 1];
  const ultimo = anos[0];

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Blog</h1>
          <p className={id.aberturaTexto}>
            O blog que a equipe manteve de {primeiro} a {ultimo}. Os posts estão como foram publicados na época.
          </p>
          <nav aria-label="Anos do blog" className={id.indice}>
            {anos.map((ano) => (
              <a key={ano} href={`#${ano}`}>
                {ano}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {anos.map((ano) => (
        <section key={ano} id={String(ano)} className={`${id.miolo} ${id.secao}`}>
          <h2 className={styles.ano}>{ano}</h2>
          <ul className={styles.posts}>
            {posts
              .filter((post) => anoDoPost(post) === ano)
              .map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className={styles.post}>
                    <span className={styles.texto}>
                      <span className={styles.data}>{dataPorExtenso(post.data)}</span>
                      <strong>{post.titulo}</strong>
                      <span className={styles.resumo}>{post.resumo}</span>
                    </span>
                    {post.capa && (
                      <Image
                        src={post.capa.src}
                        alt=""
                        width={post.capa.largura}
                        height={post.capa.altura}
                        sizes="170px"
                        className={styles.miniatura}
                        data-logo={post.capa.src.endsWith(".png") ? "sim" : undefined}
                      />
                    )}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <div className={styles.fim} />
    </main>
  );
}
