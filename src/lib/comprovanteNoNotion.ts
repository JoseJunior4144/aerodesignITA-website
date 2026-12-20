// Guarda um comprovante de doação na tabela "Comprovantes de doação (site)", no Notion da equipe.
// São três pedidos à API do Notion: abre o envio do arquivo, manda o arquivo e cria a linha da
// tabela com o arquivo anexado. Só roda no servidor (src/app/api/comprovante/route.ts).

/** O endereço da API. NOTION_API só existe para testar contra um Notion de mentira, em localhost. */
const NOTION = process.env.NOTION_API ?? "https://api.notion.com";

// A tabela fica na área particular da conta da equipe no Notion. O id não é segredo; o segredo é a chave.
const BANCO = "43bad407cf0780199fc7e5d703f4ccac";

// A integração do site só insere conteúdo: não lê a tabela, nem para descobrir a fonte de dados.
// Por isso a linha é criada pelo id do banco, na versão 2022-06-28 da API, que aceita banco com
// uma fonte de dados só.
const VERSAO = "2022-06-28";

export type Comprovante = {
  bytes: Uint8Array;
  /** Tipo do arquivo, conferido pelo conteúdo: "image/jpeg", "application/pdf"... */
  tipo: string;
  /** Nome do arquivo no Notion, criado pelo servidor. */
  arquivo: string;
  /** Turma do ITA, se a pessoa informou. */
  turma: string;
  /** Nome para o mural, se a pessoa quis aparecer. */
  nome: string;
};

async function pede(caminho: string, token: string, corpo: string | FormData) {
  const resposta = await fetch(`${NOTION}${caminho}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": VERSAO,
      // Com FormData o próprio fetch escreve o Content-Type, com o separador das partes.
      ...(typeof corpo === "string" ? { "Content-Type": "application/json" } : {}),
    },
    body: corpo,
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!resposta.ok) throw new Error(`o Notion respondeu ${resposta.status} em ${caminho}`);
  return (await resposta.json()) as { id?: string };
}

export async function guardaComprovante(token: string, comprovante: Comprovante): Promise<void> {
  const { bytes, tipo, arquivo, turma, nome } = comprovante;

  // 1. Abre o envio do arquivo.
  const envio = await pede("/v1/file_uploads", token, JSON.stringify({ filename: arquivo, content_type: tipo }));
  if (!envio.id) throw new Error("o Notion não devolveu o id do envio do arquivo");

  // 2. Manda o arquivo.
  const partes = new FormData();
  partes.append("file", new Blob([bytes as BlobPart], { type: tipo }), arquivo);
  await pede(`/v1/file_uploads/${envio.id}/send`, token, partes);

  // 3. Cria a linha da tabela, com o arquivo anexado. Quem deu nome quer aparecer no mural.
  // "Conferido" e "Recebido em" a integração não toca: um é da equipe, o outro o Notion preenche.
  const properties = {
    Nome: { title: [{ text: { content: nome || "Sem nome" } }] },
    ...(turma ? { "Turma do ITA": { rich_text: [{ text: { content: turma } }] } } : {}),
    "Pode divulgar o nome": { checkbox: Boolean(nome) },
    Comprovante: { files: [{ type: "file_upload", file_upload: { id: envio.id }, name: arquivo }] },
  };
  await pede("/v1/pages", token, JSON.stringify({ parent: { database_id: BANCO }, properties }));
}
