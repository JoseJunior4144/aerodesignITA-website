// Dados da campanha "Rumo ao Mundial" (página /vaquinha).
//
// É o único arquivo a editar no dia a dia. Salvar na branch master publica o
// site de novo em cerca de um minuto, sem mexer em mais nada.
//
// Com NOTION_TOKEN_DOACOES na Vercel, o total, o mural e o ranking vêm da tabela "Doações da
// vaquinha", no Notion da equipe, e os números daqui só valem se o Notion falhar
// (src/data/vaquinhaDoNotion.ts). A meta, a chave Pix e o resto continuam aqui.

export const campanha = {
  /** Total da viagem, em reais. */
  meta: 128000,

  /**
   * Quanto já entrou, em reais, até a data de `atualizadoEm`. Move a barra de progresso.
   * Parcial de 21/12/2026: inscrição paga pela ITAEx (10.360) + 3 passagens aéreas doadas
   * (9.600) + Pix do extrato da ITAEx de 16 a 19/12 (3.146,01, 20 Pix). É a soma do mural.
   */
  arrecadado: 23106.01,

  // A página não conta apoiadores: o Pix cai na conta da ITAEx, e a equipe não recebe a lista de
  // quem doou (decisão do Gilvan em 19/12/2026). Quem quer aparecer manda o comprovante, a equipe
  // confere e inclui o nome no mural, mais abaixo neste arquivo.

  /** Data da última parcial, no formato "AAAA-MM-DD". `null` esconde a data. */
  atualizadoEm: "2026-12-21" as string | null,

  /**
   * Data prevista da próxima parcial, no mesmo formato. `null` esconde o aviso.
   * Desde 21/12/2026 a ITAEx manda o extrato todo dia, então a página mostra só a última data.
   */
  proximaAtualizacao: null as string | null,

  pix: {
    chave: "aerodesignita@itaex.org.br",
    // Os dois campos abaixo entram no código do QR e não aceitam acento.
    // O banco de quem paga mostra o titular cadastrado na chave, não este nome.
    nome: "AERODESIGN ITA", // até 25 caracteres
    cidade: "SAO JOSE CAMPOS", // até 15 caracteres
    // Mensagem que o QR e o copia e cola já levam. A ITAEx separa o Pix da equipe pela palavra
    // "aerodesign" na mensagem (pedido dela em 21/12/2026). Sem acento.
    mensagem: "AERODESIGN",
  },
};

// O comprovante de quem doou chega pela página /vaquinha/comprovante, não por e-mail: ver
// src/lib/comprovante.ts.

/** Os grupos do mural "Quem já apoiou", na ordem em que aparecem na página. */
export const GRUPOS_DO_MURAL = ["Instituições", "Ex-alunos do ITA", "Doadores"] as const;

export type Apoio = {
  /** Nome da pessoa ou da instituição, do jeito que pediu para aparecer. */
  nome: string;
  grupo: (typeof GRUPOS_DO_MURAL)[number];
  /** Turma do ITA, para ex-aluno. Ex.: "T24". */
  turma?: string;
  /** O que o apoio foi, quando não é uma doação pelo Pix. Ex.: "Inscrição da equipe no mundial". */
  detalhe?: string;
  /** Valor do apoio. Opcional: quando existe, aparece ao lado do nome, e o mural vira um balanço. */
  valor?: number;
  /** Moeda do valor. Sem ela, vale reais. */
  moeda?: "BRL" | "USD";
};

/**
 * Quem já apoiou a viagem. A equipe recebe o comprovante, confere e inclui a linha aqui.
 * Exemplos de linha:
 *   { nome: "Fulano de Tal", grupo: "Ex-alunos do ITA", turma: "T24" },
 *   { nome: "Empresa X", grupo: "Instituições", valor: 2000 },
 */
export const mural: Apoio[] = [
  // R$ 10.360, o que a ITAEx pagou pela inscrição de US$ 1.850 (planilha da ITAEx, 21/12/2026).
  { nome: "ITAEx", grupo: "Instituições", detalhe: "Inscrição da equipe no mundial", valor: 10360 },
  // Doação direta de um ex-aluno da T90, fora do Pix da ITAEx (21/12/2026). Ele não quer o nome
  // no mural: a linha mostra só a turma, que também conta no ranking.
  { nome: "Passagens aéreas", grupo: "Ex-alunos do ITA", turma: "T90", detalhe: "3 passagens para a viagem", valor: 9600 },
];

/**
 * Quem doou sem se identificar: a linha "Doadores anônimos" do mural. `quantos` e `valor` são
 * opcionais. Com `null`, a linha não aparece.
 * Exemplo: { quantos: 12, valor: 3450 }
 */
export const anonimos: { quantos?: number; valor?: number } | null = {
  // Extrato da ITAEx de 16 a 19/12/2026: 20 Pix de 19 pessoas. Os nomes do extrato não vão para
  // o site; quem quiser aparecer pelo nome manda o comprovante.
  quantos: 19,
  valor: 3146.01,
};

/**
 * Ranking das turmas: a turma do ITA que mais doar batiza o avião (ideia do grupo dos ex-alunos,
 * 19/12/2026). Desde 21/12/2026 quem doa escreve a turma na mensagem do Pix ("AERODESIGN T29"),
 * e a ITAEx traz a turma no extrato. A equipe confere e soma aqui.
 */
export const ranking = {
  /** Data da última soma, no formato "AAAA-MM-DD". `null` esconde a data. */
  atualizadoEm: "2026-12-21" as string | null,

  /**
   * Uma linha por turma, em qualquer ordem: a página ordena pelo valor, em reais.
   * Exemplo: { turma: "T98", valor: 1500, doadores: 4 },
   */
  // Doação anônima conta para a turma (decisão do Gilvan, 21/12/2026); turma com um doador só
  // também aparece.
  turmas: [
    { turma: "T90", valor: 9600, doadores: 1 }, // 3 passagens aéreas
    // Pix de 16 a 19/12 com o nome do pagador igual, letra por letra, ao da lista do WikITA ou da
    // lista pública dos convocados do ITA 2027 (T31). A T77 foi conferida pela equipe.
    { turma: "T00", valor: 2000, doadores: 1 },
    { turma: "T77", valor: 100.01, doadores: 1 },
    { turma: "T31", valor: 70, doadores: 2 },
    { turma: "T24", valor: 50, doadores: 1 },
    { turma: "T27", valor: 2, doadores: 1 }, // 2 Pix de R$ 1
  ] as { turma: string; valor: number; doadores?: number }[],
};
