// Dados da campanha "Rumo ao Mundial" (página /vaquinha).
//
// É o único arquivo a editar no dia a dia. Salvar na branch master publica o
// site de novo em cerca de um minuto, sem mexer em mais nada.

export type Doador = {
  /** Nome como a pessoa quer aparecer. Só publicar com o ok dela. */
  nome: string;
  /** Turma do ITA, se for iteano. Ex.: "T24". Vai servir para o ranking das turmas. */
  turma?: string;
};

export const campanha = {
  /** Total da viagem, em reais. */
  meta: 128000,

  /** Quanto já entrou, em reais, até a data de `atualizadoEm`. Move a barra de progresso. */
  arrecadado: 0,

  /** Número de apoiadores até a data de `atualizadoEm`. `null` esconde o contador. */
  apoiadores: 0 as number | null,

  /** Meta de apoiadores: com ela o contador vira "0 de 20". `null` mostra só o número. */
  metaDeApoiadores: 20 as number | null,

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

/**
 * Quem doou. A seção "Quem já embarcou" só aparece quando houver alguém aqui.
 * Exemplo de linha: { nome: "Fulano de Tal", turma: "T24" },
 */
export const doadores: Doador[] = [];
