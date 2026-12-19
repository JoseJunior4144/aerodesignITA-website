// Guarda um comprovante de doação na tabela "Comprovantes de doação", no Notion da equipe.
// São três pedidos à API do Notion: abre o envio do arquivo, manda o arquivo e cria a linha da
// tabela com o arquivo anexado. Só roda no servidor (src/app/api/comprovante/route.ts).

/** O endereço da API. NOTION_API só existe para testar contra um Notion de mentira, em localhost. */
const NOTION = process.env.NOTION_API ?? "https://api.notion.com";

// A tabela "Comprovantes de doação". Os ids não são segredo; o segredo é a chave.
const BANCO = "43bad407cf078160a9e7e34592deeb68";
const FONTE_DE_DADOS = "43bad407-cf07-8178-bc8f-000b5bfe21d3";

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

async function pede(caminho: string, token: string, versao: string, corpo: string | FormData) {
  const resposta = await fetch(`${NOTION}${caminho}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": versao,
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
  const envio = await pede(
    "/v1/file_uploads",
    token,
    "2022-06-28",
    JSON.stringify({ filename: arquivo, content_type: tipo }),
  );
  if (!envio.id) throw new Error("o Notion não devolveu o id do envio do arquivo");

  // 2. Manda o arquivo.
  const partes = new FormData();
  partes.append("file", new Blob([bytes as BlobPart], { type: tipo }), arquivo);
  await pede(`/v1/file_uploads/${envio.id}/send`, token, "2022-06-28", partes);

  // 3. Cria a linha da tabela, com o arquivo anexado. Quem deu nome quer aparecer no mural.
  const properties = {
    Nome: { title: [{ text: { content: nome || "Sem nome" } }] },
    ...(turma ? { "Turma do ITA": { rich_text: [{ text: { content: turma } }] } } : {}),
    "Pode divulgar o nome": { select: { name: nome ? "Sim" : "Não" } },
    Comprovante: { files: [{ type: "file_upload", file_upload: { id: envio.id }, name: arquivo }] },
  };
  try {
    // A API atual do Notion cria a linha na fonte de dados da tabela.
    await pede(
      "/v1/pages",
      token,
      "2025-09-03",
      JSON.stringify({ parent: { type: "data_source_id", data_source_id: FONTE_DE_DADOS }, properties }),
    );
  } catch {
    // Se a API atual recusar, vale o formato antigo, pelo id do banco.
    await pede("/v1/pages", token, "2022-06-28", JSON.stringify({ parent: { database_id: BANCO }, properties }));
  }
}
