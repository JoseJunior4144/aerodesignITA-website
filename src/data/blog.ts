import dados from "./blog.json";

// O blog do site antigo da equipe (aerodesignita.wordpress.com), de 2011 a 2018: 37 posts.
// O arquivo blog.json e as imagens de public/blog são gerados a partir da exportação do
// WordPress por migracao-wordpress/_ferramentas/importa_blog.py. O texto dos posts é o que foi
// publicado na época; a conversão só simplificou a marcação e tirou e-mails de terceiros e
// números de celular.

export type Post = {
  slug: string;
  titulo: string;
  /** Data de publicação, em AAAA-MM-DD. */
  data: string;
  categorias: string[];
  enderecoAntigo: string;
  resumo: string;
  capa: { src: string; largura: number; altura: number } | null;
  /** Corpo do post, já em HTML simples e conferido pela conversão. */
  html: string;
};

/** Os posts, do mais novo para o mais antigo. */
export const posts: Post[] = dados;

export const anoDoPost = (post: Post) => Number(post.data.slice(0, 4));

export const postsDoAno = (ano: number) => posts.filter((post) => anoDoPost(post) === ano);

const porExtenso = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" });

/** "2015-11-02" vira "2 de novembro de 2015". */
export const dataPorExtenso = (data: string) => porExtenso.format(new Date(`${data}T00:00:00Z`));
