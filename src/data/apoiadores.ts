import type { StaticImageData } from "next/image";
import logoIta from "../../public/logos/ita.svg";
import logoAnsys from "../../public/patrocinio/ansys.svg";
import logoEsss from "../../public/patrocinio/esss.svg";
import logoItaex from "../../public/patrocinio/itaex.svg";
import logoFeng from "../../public/patrocinio/labfeng.jpg";
import logoLanitz from "../../public/patrocinio/lanitz-prena.png";
import logoLnca from "../../public/patrocinio/lnca.svg";
import logoOnshape from "../../public/patrocinio/onshape.png";

// Quem patrocina e quem apoia a equipe hoje. É o único lugar em que isso fica: a home mostra os
// logos e a página /patrocinio mostra cada um com o texto e o link. Para trocar um patrocinador,
// mexa aqui e ponha o arquivo do logo em public/patrocinio.
//
// De onde vem cada coisa:
// - a lista e o que cada um apoia: planilha "Patrocinadores atuais" do Drive da equipe
//   (22/11/2026), que segue o Mapa de Patrocinadores e Apoiadores do Notion. Os textos resumem a
//   coluna "Apoio", sem valores e sem nomes de contato;
// - os logos: pasta de logos da equipe no Drive; o da ESSS veio do site esss.com;
// - os sites: conferidos em 19/12/2026. O Laboratório Kwei Lien Feng não tem site próprio
//   conhecido, por isso fica sem link.
// A Lanitz-Prena é a fabricante da entelagem Oracover. A ESSS é quem representa o Ansys no
// Brasil e as duas entram juntas, pelo programa acadêmico da ESSS: os logos dos dois programas
// devem aparecer sem modificação.

export type Logo = {
  src: StaticImageData;
  alt: string;
  /** Logo só de letras, comprido e pesado: aparece um pouco menor, para não pesar mais que os outros. */
  comprido?: boolean;
};

export type Site = { rotulo: string; href: string };

export const GRUPOS = ["Patrocinadores", "Apoio institucional"] as const;

export type Apoiador = {
  /** Âncora do apoiador na página de patrocínio: /patrocinio#itaex. */
  id: string;
  nome: string;
  grupo: (typeof GRUPOS)[number];
  /** Patrocinadora principal: aparece primeiro e com o logo maior. */
  principal?: boolean;
  logos: Logo[];
  /** O que o apoio é, em uma ou duas frases. */
  texto: string;
  sites: Site[];
};

export const apoiadores: Apoiador[] = [
  {
    id: "itaex",
    nome: "ITAEx",
    grupo: "Patrocinadores",
    principal: true,
    logos: [{ src: logoItaex, alt: "ITAEx" }],
    texto:
      "A ITAEx é a associação de ex-alunos do ITA e a nossa patrocinadora principal. Administra os recursos da equipe, ajuda a pagar as despesas da temporada e pagou a inscrição na SAE Aero Design East 2027. O Pix da vaquinha cai na conta dela.",
    sites: [{ rotulo: "itaex.org.br", href: "https://itaex.org.br" }],
  },
  {
    id: "onshape",
    nome: "Onshape",
    grupo: "Patrocinadores",
    logos: [{ src: logoOnshape, alt: "Onshape" }],
    texto:
      "O avião é projetado no Onshape, um CAD que roda em nuvem. A empresa cede o ambiente da equipe pelo programa dela para equipes universitárias.",
    sites: [{ rotulo: "onshape.com", href: "https://www.onshape.com" }],
  },
  {
    id: "esss-ansys",
    nome: "ESSS e Ansys",
    grupo: "Patrocinadores",
    logos: [
      { src: logoEsss, alt: "ESSS" },
      { src: logoAnsys, alt: "Ansys" },
    ],
    texto:
      "Pelo programa de patrocínio acadêmico da ESSS, a equipe recebe as licenças do Ansys para as simulações de estrutura e de escoamento do avião.",
    sites: [
      { rotulo: "esss.com", href: "https://www.esss.com" },
      { rotulo: "ansys.com", href: "https://www.ansys.com" },
    ],
  },
  {
    id: "lanitz-prena",
    nome: "Lanitz-Prena (Oracover)",
    grupo: "Patrocinadores",
    logos: [{ src: logoLanitz, alt: "Lanitz-Prena (Oracover)", comprido: true }],
    texto: "A fabricante alemã do Oracover doou a entelagem, o filme que cobre a asa, usada em 2026.",
    sites: [{ rotulo: "oracover.de", href: "https://www.oracover.de" }],
  },
  {
    id: "ita",
    nome: "ITA",
    grupo: "Apoio institucional",
    logos: [{ src: logoIta, alt: "ITA" }],
    texto: "É a casa da equipe: cede o espaço, a infraestrutura e os laboratórios.",
    sites: [{ rotulo: "ita.br", href: "https://www.ita.br" }],
  },
  {
    id: "laboratorio-feng",
    nome: "Laboratório Kwei Lien Feng",
    grupo: "Apoio institucional",
    logos: [{ src: logoFeng, alt: "Laboratório Kwei Lien Feng" }],
    texto:
      "Laboratório de engenharia aeronáutica do ITA. É no túnel de vento dele que a equipe faz os ensaios aerodinâmicos.",
    sites: [],
  },
  {
    id: "lnca",
    nome: "LNCA",
    grupo: "Apoio institucional",
    logos: [{ src: logoLnca, alt: "LNCA" }],
    texto:
      "O Laboratório de Novos Conceitos em Aeronáutica, do ITA, cede equipamentos de ensaio, como a bancada de tração estática.",
    sites: [{ rotulo: "Site do LNCA", href: "https://sites.google.com/view/labnewconcepts" }],
  },
];

export const apoiadoresDoGrupo = (grupo: (typeof GRUPOS)[number]) => apoiadores.filter((a) => a.grupo === grupo);
