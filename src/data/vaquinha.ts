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

  /**
   * Quanto já entrou, em reais, até a data de `atualizadoEm`. Move a barra de progresso.
   * 9.984 são os 7,8 % da meta divulgados no post do Instagram. Segundo a equipe o valor
   * real é maior; fica este até a atualização de 21/12/2026.
   */
  arrecadado: 9984,

  /**
   * Número de apoiadores até a data de `atualizadoEm`. `null` esconde o contador.
   * O único até aqui é a ITAEx, que pagou a inscrição da equipe (US$ 875).
   */
  apoiadores: 1 as number | null,

  /** Meta de apoiadores: com ela o contador vira, por exemplo, "3 de 20". `null` mostra só o número. */
  metaDeApoiadores: null as number | null,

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
