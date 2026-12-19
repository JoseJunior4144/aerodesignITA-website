import { GRUPOS, apoiadores as daCasa, type Apoiador, type Site } from "./apoiadores";

// De onde o site tira a lista de patrocinadores e apoiadores (piloto de 19/12/2026).
//
// Sem configuração, vale a lista de src/data/apoiadores.ts, como sempre foi. Com as variáveis
// NOTION_TOKEN e NOTION_PATROCINADORES no ambiente (Vercel), a lista vem da tabela
// "Patrocinadores no site", no Notion da equipe: uma linha por apoiador, com Nome, Texto, Site,
// Segundo site, Grupo, Principal, Ordem e a caixa Publicado. Quem edita a linha no Notion vê a
// mudança no site em até dez minutos, sem mexer em código.
//
// - NOTION_TOKEN: a chave da integração do Notion que tem acesso só a essa tabela. É segredo:
//   fica na Vercel, nunca no repositório.
// - NOTION_PATROCINADORES: o id da tabela. Serve o id da fonte de dados ou o do banco.
// - O logo não vem do Notion (o link de arquivo de lá expira em uma hora): continua em
//   public/patrocinio, ligado à linha pela coluna "Código". Linha nova, sem logo no repositório,
//   aparece na página de patrocínio só com o nome, o texto e o link.
// - Se o Notion não responder, ou responder sem nenhuma linha publicada, vale a lista da casa:
//   a página nunca fica vazia por causa do Notion.

/** De quanto em quanto tempo, em segundos, o site relê o Notion. */
const INTERVALO = 600;

/** O endereço da API. NOTION_API só existe para testar contra um Notion de mentira, em localhost. */
const NOTION = process.env.NOTION_API ?? "https://api.notion.com";

type Pedaco = { plain_text?: string };

type Propriedade = {
  title?: Pedaco[];
  rich_text?: Pedaco[];
  url?: string | null;
  select?: { name?: string } | null;
  checkbox?: boolean;
};

type Linha = { properties?: Record<string, Propriedade | undefined> };

const texto = (pedacos?: Pedaco[]) =>
  (pedacos ?? [])
    .map((pedaco) => pedaco.plain_text ?? "")
    .join("")
    .trim();

/** "Lanitz-Prena (Oracover)" vira "lanitz-prena-oracover": a âncora de uma linha sem código. */
const comoAncora = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Só entra endereço http ou https; o rótulo é o da casa, se o endereço for o mesmo, ou o domínio. */
function comoSite(endereco: string | null | undefined, conhecido?: Apoiador): Site | undefined {
  if (!endereco) return undefined;
  let url: URL;
  try {
    url = new URL(endereco.trim());
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
  const daLista = conhecido?.sites.find((site) => site.href === url.href || site.href === endereco.trim());
  return { rotulo: daLista?.rotulo ?? url.hostname.replace(/^www\./, ""), href: url.href };
}

function daLinha(linha: Linha): Apoiador | undefined {
  const p = linha.properties ?? {};
  const codigo = texto(p["Código"]?.rich_text);
  const conhecido = daCasa.find((apoiador) => apoiador.id === codigo);
  const nome = texto(p["Nome"]?.title) || conhecido?.nome;
  if (!nome) return undefined;

  const sites = [comoSite(p["Site"]?.url, conhecido), comoSite(p["Segundo site"]?.url, conhecido)].filter(
    (site): site is Site => site !== undefined,
  );

  return {
    id: codigo || comoAncora(nome),
    nome,
    grupo: GRUPOS.find((grupo) => grupo === p["Grupo"]?.select?.name) ?? "Patrocinadores",
    principal: p["Principal"]?.checkbox === true,
    logos: conhecido?.logos ?? [],
    texto: texto(p["Texto"]?.rich_text),
    sites,
  };
}

async function consulta(caminho: string, versao: string, token: string): Promise<Linha[]> {
  const resposta = await fetch(`${NOTION}${caminho}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": versao,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filter: { property: "Publicado", checkbox: { equals: true } },
      sorts: [{ property: "Ordem", direction: "ascending" }],
      page_size: 100,
    }),
    next: { revalidate: INTERVALO },
    signal: AbortSignal.timeout(8000),
  });
  if (!resposta.ok) throw new Error(`o Notion respondeu ${resposta.status}`);
  const corpo = (await resposta.json()) as { results?: Linha[] };
  return corpo.results ?? [];
}

/** A lista de apoiadores que o site mostra: a do Notion, se estiver configurado e responder; senão, a da casa. */
export async function carregaApoiadores(): Promise<Apoiador[]> {
  const token = process.env.NOTION_TOKEN;
  const tabela = process.env.NOTION_PATROCINADORES;
  if (!token || !tabela) return daCasa;

  try {
    let linhas: Linha[];
    try {
      // A API atual do Notion consulta a fonte de dados da tabela.
      linhas = await consulta(`/v1/data_sources/${tabela}/query`, "2025-09-03", token);
    } catch {
      // Se o id for o do banco, e não o da fonte de dados, vale o endereço antigo.
      linhas = await consulta(`/v1/databases/${tabela}/query`, "2022-06-28", token);
    }
    const lista = linhas.map(daLinha).filter((apoiador): apoiador is Apoiador => apoiador !== undefined);
    if (lista.length > 0) return lista;
    console.error("Patrocinadores: o Notion não trouxe nenhuma linha publicada; vale a lista do repositório.");
  } catch (erro) {
    console.error("Patrocinadores: o Notion não respondeu; vale a lista do repositório.", erro);
  }
  return daCasa;
}
