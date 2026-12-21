import { GRUPOS, apoiadores as daCasa, type Apoiador, type Site } from "./apoiadores";
import { trataFalhaDoNotion } from "@/lib/falhaDoNotion";

// De onde o site tira a lista de patrocinadores e apoiadores (piloto de 19/12/2026, ligado à mesma
// chave da vaquinha em 21/12/2026).
//
// Com a chave NOTION_TOKEN_DOACOES no ambiente (Vercel), a lista vem da tabela "Patrocinadores no
// site", no Notion da equipe (Administrativo › Captação): uma linha por apoiador, com Nome, Texto,
// Site, Segundo site, Grupo, Principal, Ordem e a caixa Publicado. Quem edita a linha no Notion vê a
// mudança no site em até um dia, sem mexer em código. Sem a chave, vale a lista de
// src/data/apoiadores.ts.
//
// - NOTION_TOKEN_DOACOES: a chave da conexão "Site leitura vaquinha", que só lê e só enxerga esta
//   tabela e a "Doações da vaquinha" (src/data/vaquinhaDoNotion.ts). É segredo: fica na Vercel,
//   nunca no repositório.
// - O logo não vem do Notion (o link de arquivo de lá expira em uma hora): continua em
//   public/patrocinio, ligado à linha pela coluna "Código". Linha nova, sem logo no repositório,
//   aparece na página de patrocínio só com o nome, o texto e o link.
// - Se o Notion não responder, ou responder sem nenhuma linha publicada, o site mantém a última
//   página boa (src/lib/falhaDoNotion.ts): ela nunca fica vazia por causa do Notion.

/** De quanto em quanto tempo, em segundos, o site relê o Notion: uma vez por dia (Gilvan, 21/12/2026). */
const INTERVALO = 86400;

/** O endereço da API. NOTION_API só existe para testar contra um Notion de mentira, em localhost. */
const NOTION = process.env.NOTION_API ?? "https://api.notion.com";

/** A fonte de dados da tabela "Patrocinadores no site". O id não muda quando ela troca de lugar. */
const TABELA = "43bad407-cf07-8158-bc0f-000be0d1c873";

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

async function consulta(token: string): Promise<Linha[]> {
  const resposta = await fetch(`${NOTION}/v1/data_sources/${TABELA}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": "2025-09-03",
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

/** A lista de apoiadores que o site mostra: a do Notion, se estiver configurado; senão, a da casa. */
export async function carregaApoiadores(): Promise<Apoiador[]> {
  const token = process.env.NOTION_TOKEN_DOACOES;
  if (!token) return daCasa;

  try {
    const linhas = await consulta(token);
    const lista = linhas.map(daLinha).filter((apoiador): apoiador is Apoiador => apoiador !== undefined);
    if (lista.length > 0) return lista;
    throw new Error("nenhuma linha publicada na tabela");
  } catch (erro) {
    trataFalhaDoNotion("Patrocinadores", erro);
  }
  return daCasa;
}
