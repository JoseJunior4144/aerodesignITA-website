// Textos da página /patrocinio. Quem patrocina hoje, com o texto e o site de cada um, fica em
// src/data/apoiadores.ts.
//
// - A abertura é uma frase da página "Apoio e Patrocínio" do site antigo da equipe.
// - "Como apoiar" resume o Plano de Patrocínio da equipe (maio de 2026), como está na planilha
//   "Patrocinadores atuais" do Drive: níveis Bronze, Prata, Ouro e Master; material e software
//   doados entram no nível equivalente; as contrapartidas vão do logo nos banners e nas camisetas
//   ao logo em destaque no avião. Os valores de cada nível não ficam no site: quem escreve para a
//   equipe recebe o plano.
// - A lista de materiais e serviços do site antigo saiu em 19/12/2026, a pedido do Gilvan: era
//   de 2016 a 2018, e os patrocinadores de hoje são outros.

export const abertura =
  "Sua colaboração não somente ergue uma aeronave, mas proporciona aprendizado, experiência e uma melhor formação de futuros engenheiros.";

export const contato = "aerodesign.ita.br@gmail.com";

export type FormaDeApoiar = {
  titulo: string;
  texto: string[];
  acao: { rotulo: string; href: string };
};

export const formasDeApoiar: FormaDeApoiar[] = [
  {
    titulo: "Patrocínio",
    texto: [
      "A equipe tem um plano de patrocínio em quatro níveis: Bronze, Prata, Ouro e Master. Quem doa material ou software entra no nível equivalente.",
      "Conforme o nível, a marca vai nos banners, nas camisetas e no avião da competição, e aparece nos posts da equipe.",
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
