import type { Classe } from "./resultados";

// Textos da página /conquistas. Os números (títulos, pódios, anos, equipes) não ficam aqui: a
// página calcula tudo a partir de src/data/resultados.ts.

export type Categoria = {
  nome: string;
  /** Nome curto, para tabela: a categoria continua a mesma mesmo quando a equipe muda de nome. */
  curto: string;
  /** Classes do arquivo de resultados que entram neste apanhado. */
  classes: Classe[];
  texto: string;
};

export const categorias: Categoria[] = [
  {
    nome: "Classe Regular",
    curto: "Regular",
    classes: ["Regular"],
    texto:
      "É a classe em que tudo começou e a do momento atual. Dois títulos logo na chegada, em 2000 e 2001, e a volta ao pódio em 2026, com a Montenegro.",
  },
  {
    nome: "Classe Aberta e Advanced",
    curto: "Advanced",
    classes: ["Aberta", "Advanced"],
    texto:
      "A classe dos aviões grandes, que em 2012 passou a se chamar Advanced. Foi a casa da Leviatã por vinte anos, de 2003 a 2022, e é de onde vem a maior parte dos títulos.",
  },
  {
    nome: "Classe Micro",
    curto: "Micro",
    classes: ["Micro"],
    texto:
      "A classe dos aviões pequenos costuma ser a porta de entrada de quem chega. A Feng nasceu com alunos do 2º ano, e a Bismarck, em 2018, só com quem estava entrando na equipe.",
  },
];

// O "mundial" é como a equipe chama a East. A página não recita a regra das vagas (campeãs de
// cada classe e vice da Regular, segundo a equipe): mostra, em cada participação, o resultado no
// Brasil no ano anterior.
export const east = {
  texto: "A East acontece nos Estados Unidos e reúne equipes de vários países. Na equipe, é o mundial.",
  vaga: "A vaga vem da competição brasileira do ano anterior.",
  proxima: "A próxima é em março de 2027, em Lakeland, na Flórida, com a Montenegro.",
};
