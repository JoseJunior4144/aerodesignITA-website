// Resultados das equipes do ITA na SAE Brasil AeroDesign e na SAE Aero Design East.
//
// A base é a planilha "RESULTADOS GERAIS" da equipe, conferida linha a linha em 19/12/2026 com
// os arquivos oficiais da SAE Brasil, do comitê técnico (aeroct.com.br/results) e da
// SAE International. Onde a planilha e o arquivo oficial divergiam, vale aqui o oficial:
// 15-Bis em 16º em 2003, Montenegro com o nº 34 em 2005 e Leviatã com o nº 101 em 2012.
// A conferência completa, com o arquivo de origem de cada linha, está com a equipe
// (planilha "Conferência da tabela RESULTADOS GERAIS").
//
// Menções: entram as que as planilhas oficiais de notas confirmam, as de 2026 (confirmadas pela
// equipe) e a de 2009 da 100 Limites, que vem da página "Histórico" do site antigo. Ficaram de
// fora duas que as notas oficiais não sustentam: Melhor Apresentação Oral da Leviatã em 2007 e
// Melhor Projeto da Leviatã em 2011.

export type Classe = "Regular" | "Aberta" | "Advanced" | "Micro" | "Acesso";

export type Resultado = {
  ano: number;
  equipe: string;
  /** A Classe Aberta passou a se chamar Advanced em 2012. "Acesso" é o torneio de acesso. */
  classe: Classe;
  /** Colocação final na classe. `null` quando a equipe se inscreveu e não competiu. */
  posicao: number | null;
  /** Número da equipe na competição. */
  numero: number;
  /** Menções honrosas e prêmios parciais. */
  mencoes?: string[];
};

export const resultadosNacionais: Resultado[] = [
  { ano: 2000, equipe: "Aer-2001", classe: "Regular", posicao: 1, numero: 2 },
  { ano: 2001, equipe: "AeroLovers", classe: "Regular", posicao: 1, numero: 26 },
  { ano: 2001, equipe: "Aer-2002", classe: "Regular", posicao: 17, numero: 23 },
  { ano: 2002, equipe: "Herdeiros de Prandtl", classe: "Regular", posicao: 5, numero: 13 },
  { ano: 2003, equipe: "Leviatã", classe: "Aberta", posicao: 3, numero: 6 },
  { ano: 2003, equipe: "15-Bis", classe: "Regular", posicao: 16, numero: 7 },
  { ano: 2004, equipe: "Leviatã", classe: "Aberta", posicao: 1, numero: 41 },
  { ano: 2004, equipe: "Montenegro", classe: "Regular", posicao: 10, numero: 42 },
  { ano: 2005, equipe: "Leviatã", classe: "Aberta", posicao: null, numero: 28 },
  { ano: 2005, equipe: "Montenegro", classe: "Regular", posicao: null, numero: 34 },
  { ano: 2006, equipe: "Leviatã", classe: "Aberta", posicao: 8, numero: 44 },
  { ano: 2006, equipe: "Montenegro", classe: "Regular", posicao: 19, numero: 58 },
  { ano: 2006, equipe: "100 Limites", classe: "Regular", posicao: 38, numero: 69 },
  { ano: 2007, equipe: "Leviatã", classe: "Aberta", posicao: 7, numero: 24 },
  { ano: 2007, equipe: "Leviatã-Tiamat", classe: "Aberta", posicao: 8, numero: 25 },
  { ano: 2007, equipe: "Hovergama", classe: "Regular", posicao: 7, numero: 14 },
  { ano: 2007, equipe: "100 Limites", classe: "Regular", posicao: 30, numero: 16, mencoes: ["Melhor Projeto"] },
  { ano: 2008, equipe: "100 Limites", classe: "Regular", posicao: 3, numero: 51 },
  { ano: 2009, equipe: "Leviatã", classe: "Aberta", posicao: 4, numero: 44, mencoes: ["Melhor Apresentação Oral"] },
  {
    ano: 2009,
    equipe: "100 Limites",
    classe: "Regular",
    posicao: 24,
    numero: 43,
    mencoes: ["Projeto Inovador e Ousadia"],
  },
  { ano: 2009, equipe: "Razgriz", classe: "Regular", posicao: 33, numero: 45 },
  { ano: 2009, equipe: "No Limite", classe: "Micro", posicao: 3, numero: 86 },
  { ano: 2010, equipe: "Leviatã", classe: "Aberta", posicao: 1, numero: 80 },
  { ano: 2010, equipe: "100 Limites", classe: "Regular", posicao: 12, numero: 52 },
  { ano: 2010, equipe: "Feng", classe: "Micro", posicao: 4, numero: 94, mencoes: ["Melhor Apresentação Oral"] },
  {
    ano: 2011,
    equipe: "Leviatã",
    classe: "Aberta",
    posicao: 1,
    numero: 77,
    mencoes: ["Precisão de Aquisição de Dados"],
  },
  { ano: 2011, equipe: "100 Limites", classe: "Regular", posicao: 19, numero: 44 },
  { ano: 2011, equipe: "Feng", classe: "Micro", posicao: 5, numero: 83 },
  { ano: 2012, equipe: "Leviatã", classe: "Advanced", posicao: null, numero: 101 },
  { ano: 2012, equipe: "100 Limites", classe: "Regular", posicao: 15, numero: 18 },
  { ano: 2012, equipe: "Feng", classe: "Micro", posicao: 6, numero: 203, mencoes: ["Melhor Apresentação Oral"] },
  {
    ano: 2013,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 2,
    numero: 104,
    mencoes: ["Melhor Projeto", "Melhor Apresentação Oral"],
  },
  { ano: 2013, equipe: "Feng", classe: "Micro", posicao: 15, numero: 207 },
  { ano: 2014, equipe: "Leviatã", classe: "Advanced", posicao: 3, numero: 102, mencoes: ["Melhor Projeto"] },
  {
    ano: 2015,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 1,
    numero: 103,
    mencoes: ["Melhor Projeto", "Maior Acuracidade", "Maior Peso Carregado"],
  },
  { ano: 2016, equipe: "Leviatã", classe: "Advanced", posicao: 4, numero: 101 },
  { ano: 2016, equipe: "Tiamat", classe: "Acesso", posicao: 14, numero: 329 },
  { ano: 2017, equipe: "Leviatã", classe: "Advanced", posicao: 4, numero: 105, mencoes: ["Melhor Projeto"] },
  { ano: 2017, equipe: "Montenegro", classe: "Regular", posicao: 21, numero: 45 },
  {
    ano: 2018,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 3,
    numero: 104,
    mencoes: ["Melhor Apresentação Oral"],
  },
  { ano: 2018, equipe: "Montenegro", classe: "Regular", posicao: 19, numero: 21 },
  { ano: 2018, equipe: "Bismarck", classe: "Acesso", posicao: 7, numero: 326 },
  {
    ano: 2019,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 1,
    numero: 103,
    mencoes: ["Melhor Apresentação Oral"],
  },
  { ano: 2019, equipe: "Montenegro", classe: "Regular", posicao: 36, numero: 19 },
  { ano: 2019, equipe: "Bismarck", classe: "Micro", posicao: 10, numero: 210 },
  { ano: 2020, equipe: "Leviatã", classe: "Advanced", posicao: 2, numero: 101 },
  { ano: 2020, equipe: "Bismarck", classe: "Micro", posicao: 12, numero: 210 },
  { ano: 2021, equipe: "Leviatã", classe: "Advanced", posicao: 2, numero: 102 },
  { ano: 2021, equipe: "Bismarck", classe: "Micro", posicao: 12, numero: 212 },
  { ano: 2022, equipe: "Leviatã", classe: "Advanced", posicao: 5, numero: 102 },
  { ano: 2022, equipe: "Bismarck", classe: "Micro", posicao: 20, numero: 212 },
  { ano: 2023, equipe: "Bismarck", classe: "Micro", posicao: 16, numero: 219 },
  { ano: 2023, equipe: "Montenegro", classe: "Acesso", posicao: 4, numero: 318 },
  { ano: 2024, equipe: "Montenegro", classe: "Regular", posicao: 18, numero: 51 },
  { ano: 2024, equipe: "Bismarck", classe: "Micro", posicao: 10, numero: 214, mencoes: ["Menor Volume de Caixa"] },
  { ano: 2025, equipe: "Montenegro", classe: "Regular", posicao: 7, numero: 18 },
  {
    ano: 2026,
    equipe: "Montenegro",
    classe: "Regular",
    posicao: 2,
    numero: 7,
    mencoes: ["Maior Eficiência Estrutural", "Maior Acuracidade"],
  },
  { ano: 2026, equipe: "Bismarck", classe: "Micro", posicao: 16, numero: 217 },
];

// SAE Aero Design East, nos Estados Unidos. É outra competição, da SAE International, e as
// posições e os números vêm das planilhas dela. A vaga na East de um ano é conquistada na
// competição brasileira do ano anterior (ver `vagaDaEast`). Segundo a equipe (19/12/2026), hoje
// vão as campeãs de cada classe e, na Regular, também a vice-campeã; não se sabe se sempre foi
// assim. Em 2022 a Leviatã foi à East como vice-campeã da Advanced de 2021: a campeã era da mesma
// escola que venceu a Regular (EESC-USP, nas duas classificações oficiais de 2021) e, pela regra,
// só podia ir por uma das classes; foi pela Regular (explicação do Gilvan, 19/12/2026).
export type ResultadoEast = Resultado & {
  /** Nome com que a equipe competiu no Brasil, quando é diferente do que usou na East. */
  nomeNoBrasil?: string;
  /** Explicação da vaga, quando ela não veio do jeito de sempre. */
  notaDaVaga?: string;
};

// Em 2002 a equipe campeã brasileira de 2001 (AeroLovers) competiu inscrita como "Bandeirante".
export const resultadosEast: ResultadoEast[] = [
  { ano: 2001, equipe: "Aer-2001", classe: "Regular", posicao: 2, numero: 10 },
  { ano: 2002, equipe: "Bandeirante", classe: "Regular", posicao: 3, numero: 2, nomeNoBrasil: "AeroLovers" },
  { ano: 2005, equipe: "Leviatã", classe: "Aberta", posicao: 4, numero: 215 },
  {
    ano: 2011,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 5,
    numero: 211,
    mencoes: ["3º melhor relatório de projeto", "2ª melhor apresentação"],
  },
  {
    ano: 2012,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 3,
    numero: 213,
    mencoes: ["2º melhor relatório de projeto", "3ª maior carga"],
  },
  { ano: 2016, equipe: "Leviatã", classe: "Advanced", posicao: 8, numero: 211 },
  { ano: 2020, equipe: "Leviatã", classe: "Advanced", posicao: 7, numero: 211 },
  {
    ano: 2022,
    equipe: "Leviatã",
    classe: "Advanced",
    posicao: 9,
    numero: 242,
    mencoes: ["3º melhor desempenho de missão"],
    notaDaVaga: "a campeã foi à East pela classe Regular",
  },
];

const naCompeticao = <T extends Resultado>(r: T): r is T & { posicao: number } =>
  r.classe !== "Acesso" && r.posicao !== null;

/**
 * Colocações que valem troféu na competição nacional: até o 3º lugar em qualquer classe e, na
 * Regular, até o 5º. A regra da Regular é a de hoje, informada pela equipe em 19/12/2026; falta
 * confirmar se já valia em 2002, ano do único 5º lugar do ITA nessa classe.
 */
export const ganhaTrofeu = (r: Resultado) =>
  r.classe !== "Acesso" && r.posicao !== null && r.posicao <= (r.classe === "Regular" ? 5 : 3);

/** O resultado da equipe no Brasil no ano anterior ao de uma East: é dele que vem a vaga. */
export const vagaDaEast = (east: ResultadoEast) =>
  resultadosNacionais
    .filter(naCompeticao)
    .find((r) => r.ano === east.ano - 1 && r.equipe === (east.nomeNoBrasil ?? east.equipe));

/** Primeiros lugares na competição nacional (o torneio de acesso não conta). */
export const titulosNacionais = resultadosNacionais.filter(naCompeticao).filter((r) => r.posicao === 1);

/** Do 1º ao 3º lugar na competição nacional. */
export const podiosNacionais = resultadosNacionais.filter(naCompeticao).filter((r) => r.posicao <= 3);

/** Do 1º ao 3º lugar na SAE Aero Design East. */
export const podiosEast = resultadosEast.filter(naCompeticao).filter((r) => r.posicao <= 3);
