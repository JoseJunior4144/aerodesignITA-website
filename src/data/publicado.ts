// O que já está liberado no site.
//
// Página pronta mas ainda não conferida pela equipe fica com `false`: some do menu, a rota
// devolve "página não encontrada" e nenhuma outra página liga para ela. Para pôr no ar, troque
// para `true` e publique.
//
// 19/12/2026: foram ao ar História, páginas por ano, Conquistas, Galeria e Patrocínio (o Gilvan
// aprovou os textos dos patrocinadores "por enquanto"). O blog, com os 37 posts do site antigo,
// fica para depois.
export const NO_AR: Record<"blog" | "patrocinio", boolean> = {
  blog: false,
  patrocinio: true,
};
