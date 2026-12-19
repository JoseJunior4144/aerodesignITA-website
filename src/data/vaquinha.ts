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

  // A página não conta apoiadores: o Pix cai na conta da ITAEx, e a equipe não recebe a lista de
  // quem doou (decisão do Gilvan em 19/12/2026). Quem quer se identificar manda o comprovante.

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
 * Para onde vai o comprovante de quem doou e quer se identificar. Hoje é o e-mail da equipe, que
 * já abre com o assunto e as perguntas preenchidos; a pessoa só anexa o comprovante.
 * Para trocar por um formulário, basta pôr o endereço dele em `href`.
 */
const assunto = "Comprovante de doação: Rumo ao mundial";
const mensagem = [
  "Olá! Segue em anexo o comprovante da minha doação para a campanha Rumo ao mundial.",
  "",
  "Nome:",
  "Turma do ITA (se for iteano):",
  "A equipe pode divulgar meu nome: sim / não",
].join("\n");

export const comprovante = {
  email: "aerodesign@ita.br",
  href: `mailto:aerodesign@ita.br?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(mensagem)}`,
};

/**
 * Quem doou, mandou o comprovante e deixou divulgar o nome. A seção "Quem já embarcou" só aparece
 * quando houver alguém aqui. Exemplo de linha: { nome: "Fulano de Tal", turma: "T24" },
 */
export const doadores: Doador[] = [];
