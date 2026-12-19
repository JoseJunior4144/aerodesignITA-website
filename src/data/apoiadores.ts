import type { StaticImageData } from "next/image";
import logoIta from "../../public/logos/ita.png";
import logoItaex from "../../public/patrocinio/itaex.png";
import logoFeng from "../../public/patrocinio/labfeng.jpg";
import logoOnshape from "../../public/patrocinio/onshape.png";

// Quem patrocina e quem apoia a equipe hoje.
// Fonte: planilha "Patrocinadores atuais" do Drive da equipe (22/11/2026), que segue o
// Mapa de Patrocinadores e Apoiadores do Notion. Ao mudar um patrocinador, é só mexer aqui.
//
// `logo` fica de fora enquanto o arquivo do logo não estiver em public/patrocinio:
// nesse caso o site mostra o nome por escrito. Faltam os da ESSS/Ansys, da Oracover e do LNCA.

export type Apoiador = {
  nome: string;
  logo?: StaticImageData;
  /** Mostra o nome embaixo do logo. Para brasão ou emblema que não traz o nome escrito. */
  comNome?: boolean;
};

export type GrupoDeApoio = {
  titulo: string;
  apoiadores: Apoiador[];
};

export const apoio: GrupoDeApoio[] = [
  {
    titulo: "Patrocinador principal",
    apoiadores: [{ nome: "ITAEx", logo: logoItaex }],
  },
  {
    titulo: "Patrocinadores",
    apoiadores: [{ nome: "Onshape", logo: logoOnshape }, { nome: "ESSS · Ansys" }, { nome: "Oracover" }],
  },
  {
    titulo: "Apoio institucional",
    apoiadores: [
      { nome: "ITA", logo: logoIta, comNome: true },
      { nome: "Laboratório Kwei Lien Feng", logo: logoFeng, comNome: true },
      { nome: "LNCA" },
    ],
  },
];
