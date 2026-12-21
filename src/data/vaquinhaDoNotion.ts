import { GRUPOS_DO_MURAL, anonimos, campanha, mural, ranking, type Apoio } from "./vaquinha";
import { trataFalhaDoNotion } from "@/lib/falhaDoNotion";

// De onde a página da vaquinha tira o total, o mural e o ranking (desde 21/12/2026).
//
// Com a variável NOTION_TOKEN_DOACOES na Vercel, os números vêm da tabela "Doações da vaquinha",
// no Notion da equipe (Administrativo › Projetos Administrativos › Planejamento Financeiro — SAE
// East 2027): uma linha por doação. Quem confirma uma turma ou dá baixa numa doação no Notion vê
// a mudança no site em até dez minutos. Sem a variável, vale o que está em src/data/vaquinha.ts. Se o
// Notion falhar, o site mantém a última página boa (src/lib/falhaDoNotion.ts).
//
// A tabela tem o nome de quem doou. O site lê tudo no servidor e só põe na página:
// - o total das linhas com Baixa;
// - o ranking: soma por Turma, só das linhas com Confiança "Confirmada" ou "Nome igual";
// - no mural, o "Nome no mural" de quem marcou "Divulgar nome" (sem nome no mural, vale o título
//   da linha) e o "Detalhe no mural" das doações que aparecem sem nome (ex.: "3 passagens aéreas");
// - o resto vira a linha "Doadores anônimos": quantas pessoas e quanto.
// - NOTION_TOKEN_DOACOES é a chave de uma conexão que só lê, e só essa tabela. É segredo: fica na
//   Vercel, nunca no repositório.

/** De quanto em quanto tempo, em segundos, o site relê o Notion. */
const INTERVALO = 600;

/** O endereço da API. NOTION_API só existe para testar contra um Notion de mentira, em localhost. */
const NOTION = process.env.NOTION_API ?? "https://api.notion.com";

/** A tabela "Doações da vaquinha". O id não muda quando ela troca de lugar no Notion. */
const TABELA = "43dad407cf0781be824ec71173976707";

/** Só estas confianças põem a turma no ranking; "Provável" e "Pista" esperam alguém confirmar. */
const CONFIAVEIS = new Set(["Confirmada", "Nome igual"]);
const SIGLA_DE_TURMA = /^T\d{2}$/;

type Pedaco = { plain_text?: string };

type Propriedade = {
  title?: Pedaco[];
  rich_text?: Pedaco[];
  number?: number | null;
  select?: { name?: string } | null;
  checkbox?: boolean;
};

export type LinhaDoNotion = { last_edited_time?: string; properties?: Record<string, Propriedade | undefined> };

export type DadosDaVaquinha = {
  arrecadado: number;
  atualizadoEm: string | null;
  mural: Apoio[];
  anonimos: { quantos?: number; valor?: number } | null;
  ranking: { atualizadoEm: string | null; turmas: { turma: string; valor: number; doadores?: number }[] };
};

const daCasa: DadosDaVaquinha = {
  arrecadado: campanha.arrecadado,
  atualizadoEm: campanha.atualizadoEm,
  mural,
  anonimos,
  ranking,
};

const texto = (pedacos?: Pedaco[]) =>
  (pedacos ?? [])
    .map((pedaco) => pedaco.plain_text ?? "")
    .join("")
    .trim();

/** Data de São José dos Campos, no formato "AAAA-MM-DD", de um instante do Notion (que vem em UTC). */
const diaNoBrasil = (instante: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(instante));

/** Soma as linhas com baixa. Devolve undefined se nenhuma linha servir, para valer o repositório. */
export function resumeDoacoes(linhas: LinhaDoNotion[]): DadosDaVaquinha | undefined {
  // Tudo em centavos, para a soma não acumular erro de vírgula.
  let total = 0;
  let ultimaEdicao = "";
  let contadas = 0;
  const muralPorNome = new Map<string, Apoio & { centavos: number }>();
  const anonimosVistos = new Set<string>();
  let anonimosCentavos = 0;
  const porTurma = new Map<string, { centavos: number; doadores: Set<string> }>();
  const pixVistos = new Set<string>();

  for (const linha of linhas) {
    const p = linha.properties ?? {};
    if (p["Baixa"]?.checkbox !== true) continue;
    const valor = p["Valor"]?.number;
    if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) continue;

    // O mesmo Pix lançado duas vezes no Notion conta uma vez só.
    const pix = texto(p["ID do Pix"]?.rich_text);
    if (pix && pixVistos.has(pix)) continue;
    pixVistos.add(pix);

    const centavos = Math.round(valor * 100);
    contadas += 1;
    total += centavos;
    if ((linha.last_edited_time ?? "") > ultimaEdicao) ultimaEdicao = linha.last_edited_time ?? "";

    // O título identifica quem doou: dois Pix com o mesmo nome contam como um doador só.
    const titulo = texto(p["Doação"]?.title);
    const doador = titulo.toLocaleLowerCase("pt-BR") || `linha ${contadas}`;

    const turmaDaLinha = p["Turma"]?.select?.name ?? "";
    const turma =
      SIGLA_DE_TURMA.test(turmaDaLinha) && CONFIAVEIS.has(p["Confiança"]?.select?.name ?? "") ? turmaDaLinha : undefined;
    if (turma) {
      const soma = porTurma.get(turma) ?? { centavos: 0, doadores: new Set<string>() };
      soma.centavos += centavos;
      soma.doadores.add(doador);
      porTurma.set(turma, soma);
    }

    const divulgar = p["Divulgar nome"]?.checkbox === true;
    const detalhe = texto(p["Detalhe no mural"]?.rich_text);
    const nome = divulgar ? texto(p["Nome no mural"]?.rich_text) || titulo : detalhe;
    if (!nome) {
      anonimosVistos.add(doador);
      anonimosCentavos += centavos;
      continue;
    }
    const grupo =
      GRUPOS_DO_MURAL.find((g) => g === p["Grupo no mural"]?.select?.name) ?? (turma ? "Ex-alunos do ITA" : "Doadores");
    const chave = `${grupo}|${nome}|${turma ?? ""}`;
    const linhaDoMural = muralPorNome.get(chave) ?? {
      nome,
      grupo,
      turma,
      detalhe: divulgar && detalhe ? detalhe : undefined,
      centavos: 0,
    };
    linhaDoMural.centavos += centavos;
    muralPorNome.set(chave, linhaDoMural);
  }

  if (contadas === 0) return undefined;
  const dia = ultimaEdicao ? diaNoBrasil(ultimaEdicao) : null;

  return {
    arrecadado: total / 100,
    atualizadoEm: dia,
    mural: Array.from(muralPorNome.values())
      .sort((a, b) => b.centavos - a.centavos)
      .map(({ centavos, ...apoio }) => ({ ...apoio, valor: centavos / 100 })),
    anonimos: anonimosVistos.size > 0 ? { quantos: anonimosVistos.size, valor: anonimosCentavos / 100 } : null,
    ranking: {
      atualizadoEm: dia,
      turmas: Array.from(porTurma.entries()).map(([turma, soma]) => ({
        turma,
        valor: soma.centavos / 100,
        doadores: soma.doadores.size,
      })),
    },
  };
}

async function todasAsLinhas(token: string): Promise<LinhaDoNotion[]> {
  const linhas: LinhaDoNotion[] = [];
  let cursor: string | undefined;
  for (let pagina = 0; pagina < 20; pagina++) {
    const resposta = await fetch(`${NOTION}/v1/databases/${TABELA}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { property: "Baixa", checkbox: { equals: true } },
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
      }),
      next: { revalidate: INTERVALO },
      signal: AbortSignal.timeout(8000),
    });
    if (!resposta.ok) throw new Error(`o Notion respondeu ${resposta.status}`);
    const corpo = (await resposta.json()) as { results?: LinhaDoNotion[]; has_more?: boolean; next_cursor?: string | null };
    linhas.push(...(corpo.results ?? []));
    if (!corpo.has_more || !corpo.next_cursor) break;
    cursor = corpo.next_cursor;
  }
  return linhas;
}

/** Os números da vaquinha: os do Notion, se estiver configurado; senão, os do repositório. */
export async function carregaVaquinha(): Promise<DadosDaVaquinha> {
  const token = process.env.NOTION_TOKEN_DOACOES;
  if (!token) return daCasa;
  try {
    const dados = resumeDoacoes(await todasAsLinhas(token));
    if (dados) return dados;
    throw new Error("nenhuma doação com baixa na tabela");
  } catch (erro) {
    trataFalhaDoNotion("Vaquinha", erro);
  }
  return daCasa;
}
