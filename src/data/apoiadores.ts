import type { StaticImageData } from "next/image";
import logoIta from "../../public/logos/ita.svg";
import logoAnsys from "../../public/patrocinio/ansys.svg";
import logoEsss from "../../public/patrocinio/esss.svg";
import logoItaex from "../../public/patrocinio/itaex.svg";
import logoFeng from "../../public/patrocinio/labfeng.jpg";
import logoLanitz from "../../public/patrocinio/lanitz-prena.png";
import logoLnca from "../../public/patrocinio/lnca.svg";
import logoOnshape from "../../public/patrocinio/onshape.png";

// Quem patrocina e quem apoia a equipe hoje.
// Fonte: planilha "Patrocinadores atuais" do Drive da equipe (22/11/2026), que segue o
// Mapa de Patrocinadores e Apoiadores do Notion. Ao mudar um patrocinador, é só mexer aqui
// e pôr o arquivo do logo em public/patrocinio.
//
// Os logos são os da pasta de logos da equipe no Drive; o da ESSS veio do site esss.com.
// A Lanitz-Prena é a fabricante da entelagem Oracover.

export type Apoiador = {
  nome: string;
  logo: StaticImageData;
  /** Patrocinador principal: o logo aparece maior. */
  destaque?: boolean;
  /** Logo só de letras, comprido e pesado: aparece um pouco menor, para não pesar mais que os outros. */
  comprido?: boolean;
};

export type GrupoDeApoio = {
  titulo: string;
  apoiadores: Apoiador[];
};

export const apoio: GrupoDeApoio[] = [
  {
    titulo: "Patrocinadores",
    apoiadores: [
      { nome: "ITAEx", logo: logoItaex, destaque: true },
      { nome: "Onshape", logo: logoOnshape },
      { nome: "ESSS", logo: logoEsss },
      { nome: "Ansys", logo: logoAnsys },
      { nome: "Lanitz-Prena (Oracover)", logo: logoLanitz, comprido: true },
    ],
  },
  {
    titulo: "Apoio institucional",
    apoiadores: [
      { nome: "ITA", logo: logoIta },
      { nome: "Laboratório Kwei Lien Feng", logo: logoFeng },
      { nome: "LNCA", logo: logoLnca },
    ],
  },
];
