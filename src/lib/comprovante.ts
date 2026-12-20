// Envio do comprovante de doação pelo próprio site (página /vaquinha/comprovante).
//
// O arquivo e a turma vão para a tabela "Comprovantes de doação (site)", na área particular da
// conta da equipe no Notion, onde cada envio é conferido antes de entrar no ranking das turmas e no
// mural. Nada vai por e-mail (decisão do Gilvan em 19/12/2026).
//
// O envio só liga quando a chave do Notion está no ambiente (Vercel):
// - NOTION_TOKEN_COMPROVANTES: chave da conexão "Site AeroDesign ITA" (espaço AeroDesign ITA), que
//   só insere conteúdo e está ligada só à tabela dos comprovantes. É segredo: nunca vai para o
//   repositório.
// Enquanto a chave não existe, a página da vaquinha não mostra o caminho para enviar, e a página
// de envio aparece com o botão desligado.

/** Onde fica a página de envio. */
export const CAMINHO_DO_ENVIO = "/vaquinha/comprovante";

/** Tamanho máximo do arquivo, em bytes: 4 MB. A Vercel recusa pedido maior que 4,5 MB. */
export const TAMANHO_MAXIMO = 4 * 1024 * 1024;

/** O envio de comprovantes está ligado? Só faz sentido no servidor. */
export const envioLigado = () => Boolean(process.env.NOTION_TOKEN_COMPROVANTES);
