// Textos da página /patrocinio. Quem patrocina hoje, com o texto e o site de cada um, fica em
// src/data/apoiadores.ts.
//
// - A abertura é uma frase da página "Apoio e Patrocínio" do site antigo da equipe.
// - "Como apoiar" segue o Plano de Patrocínio da equipe (maio de 2026, no Drive, na pasta da
//   planilha "Patrocinadores atuais"): os níveis Bronze, Prata e Ouro, cada um somando as
//   contrapartidas do anterior; material, software e serviço entram no nível correspondente ao
//   que for fornecido; outros formatos podem ser combinados com a equipe. O plano cita o nível
//   Master no sumário, mas não traz as contrapartidas dele: as do quadro vêm do Mapa de
//   Patrocinadores e Apoiadores do Notion (linha da ITAEx) e do item "Informativos" do plano.
//   Os valores de cada nível não ficam no site: quem escreve para a equipe recebe o plano.
// - A lista de materiais e serviços do site antigo saiu em 19/12/2026, a pedido do Gilvan: era
//   de 2016 a 2018, e os patrocinadores de hoje são outros.
// - O e-mail de contato é o do plano (decisão do Gilvan em 19/12/2026).

export const abertura =
  "Sua colaboração não somente ergue uma aeronave, mas proporciona aprendizado, experiência e uma melhor formação de futuros engenheiros.";

export const contato = "aerodesign@ita.br";

export const NIVEIS = ["Bronze", "Prata", "Ouro", "Master"] as const;
export type Nivel = (typeof NIVEIS)[number];

/** Uma contrapartida do plano e o nível em que ela começa a valer. */
export type Contrapartida = { texto: string; aPartirDe: Nivel };

/** O nível dá esta contrapartida? Cada nível soma o que os anteriores dão. */
export const nivelInclui = (nivel: Nivel, contrapartida: Contrapartida) =>
  NIVEIS.indexOf(nivel) >= NIVEIS.indexOf(contrapartida.aPartirDe);

export type FormaDeApoiar = {
  titulo: string;
  texto: string[];
  /** O quadro do que cada nível de patrocínio dá. */
  contrapartidas?: Contrapartida[];
  acao: { rotulo: string; href: string };
};

export const formasDeApoiar: FormaDeApoiar[] = [
  {
    titulo: "Patrocínio",
    texto: [
      "O plano de patrocínio tem quatro níveis, e cada um soma as contrapartidas do anterior.",
      "Quem doa material, software ou serviço entra no nível correspondente ao que foi doado. Outro formato de apoio pode ser combinado com a equipe.",
    ],
    contrapartidas: [
      { texto: "Logo nos banners da competição", aPartirDe: "Bronze" },
      { texto: "Citação nas publicações de resultados", aPartirDe: "Bronze" },
      { texto: "Logo nas camisetas da competição", aPartirDe: "Prata" },
      { texto: "Publicação exclusiva nas redes sociais", aPartirDe: "Prata" },
      { texto: "Divulgação de recrutamento no ITA", aPartirDe: "Prata" },
      { texto: "Logo nos aviões da competição", aPartirDe: "Ouro" },
      { texto: "Vídeo de agradecimento no Instagram", aPartirDe: "Ouro" },
      { texto: "Logo no vídeo oficial de voo", aPartirDe: "Ouro" },
      { texto: "Logo em destaque no avião, nas camisetas e nos banners", aPartirDe: "Master" },
      { texto: "Informativo da temporada, com balanço financeiro", aPartirDe: "Master" },
    ],
    acao: { rotulo: "Pedir o plano de patrocínio", href: `mailto:${contato}` },
  },
  {
    titulo: "Doação",
    texto: [
      "Em março de 2027 a equipe vai à SAE Aero Design East, nos Estados Unidos. A vaquinha da viagem recebe doações por Pix, de qualquer valor.",
    ],
    acao: { rotulo: "Ver a vaquinha", href: "/vaquinha" },
  },
];
