// Dados da campanha "Rumo ao Mundial" (página /vaquinha).
//
// É o único arquivo a editar no dia a dia. Salvar na branch master publica o
// site de novo em cerca de um minuto, sem mexer em mais nada.

export const campanha = {
  /** Total da viagem, em reais. */
  meta: 128000,

  /**
   * Quanto já entrou, em reais, até a data de `atualizadoEm`. Move a barra de progresso.
   * 9.984 são os 7,8 % da meta divulgados no post do Instagram. Segundo a equipe o valor
   * real é maior; fica este até a atualização de 21/12/2026.
   */
  arrecadado: 9984,

  // A página não conta apoiadores: o Pix cai na conta da ITAEx, e a equipe não recebe a lista de
  // quem doou (decisão do Gilvan em 19/12/2026). Quem quer aparecer manda o comprovante, a equipe
  // confere e inclui o nome no mural, mais abaixo neste arquivo.

  /** Data da última parcial, no formato "AAAA-MM-DD". `null` esconde a data. */
  atualizadoEm: "2026-12-17" as string | null,

  /** Data prevista da próxima parcial, no mesmo formato. `null` esconde o aviso. */
  proximaAtualizacao: "2026-12-21" as string | null,

  pix: {
    chave: "aerodesignita@itaex.org.br",
    // Os dois campos abaixo entram no código do QR e não aceitam acento.
    // O banco de quem paga mostra o titular cadastrado na chave, não este nome.
    nome: "AERODESIGN ITA", // até 25 caracteres
    cidade: "SAO JOSE CAMPOS", // até 15 caracteres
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
  // US$ 1.850, o valor da inscrição, confirmado pelo Gilvan em 19/12/2026. Quando chegar o
  // comprovante com a cotação do dia, dá para trocar pelo valor em reais.
  { nome: "ITAEx", grupo: "Instituições", detalhe: "Inscrição da equipe no mundial", valor: 1850, moeda: "USD" },
];

/**
 * Quem doou sem se identificar: a linha "Doadores anônimos" do mural. `quantos` e `valor` são
 * opcionais. Com `null`, a linha não aparece.
 * Exemplo: { quantos: 12, valor: 3450 }
 */
export const anonimos: { quantos?: number; valor?: number } | null = null;

/**
 * Ranking das turmas: a turma do ITA que mais doar batiza o avião (ideia do grupo dos ex-alunos,
 * 19/12/2026). A ITAEx não informa quem doou; quem quer contar para a turma manda o comprovante
 * com a turma, a equipe confere um por um e soma aqui.
 */
export const ranking = {
  /** Data da última soma, no formato "AAAA-MM-DD". `null` esconde a data. */
  atualizadoEm: null as string | null,

  /**
   * Uma linha por turma, em qualquer ordem: a página ordena pelo valor, em reais.
   * Exemplo: { turma: "T98", valor: 1500, doadores: 4 },
   */
  turmas: [] as { turma: string; valor: number; doadores?: number }[],
};
