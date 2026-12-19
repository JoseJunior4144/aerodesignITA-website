import medidas from "./fotos-dos-anos.json";
import { capitulos, type Momento } from "./historia";
import { resultadosNacionais } from "./resultados";

// O que cada ano tem além dos resultados: as fotos (páginas /historia/[ano] e /galeria) e os
// vídeos. A primeira foto de cada ano é a capa dele na galeria.
//
// De onde vêm as fotos:
// - a página "Aeronaves do ITA" do site antigo trazia uma foto por avião, com o ano escrito na
//   própria imagem (2000 a 2015); as páginas "Competição de 2009", "2011" e "2015" e os posts da
//   East de 2016 completam;
// - o que a legenda afirma além do ano vem do número pintado no avião, conferido com
//   src/data/resultados.ts (nº 16 e nº 51 e nº 43 e nº 18 são da 100 Limites; o nº 10 foi o do
//   ITA na East de 2001), ou do nome do arquivo original ("2009-fw", "2011-feng", "2012-mi",
//   "azulao_vermelhinho").
// - 2017, 2018 e 2019 vieram da Galeria do Acervo no Drive da equipe, em 19/12/2026: as de 2017
//   estavam soltas na pasta do ano (avião nº 45, camisetas "045 MTN"); as de 2018, em
//   "Advanced - fotos (do Projeto 2018) > 13 - Campanha de Ensaios > 9 - Voo 20-10-2018", com a
//   marca do fotógrafo; as de 2019 são os arquivos "Pódio_LEV", "Inspecao_LEV" e "Equipe_MTN".
// - 2020, 2021 e 2023 a 2025 ainda não têm foto aqui: falta escolher na Galeria do Drive.
//
// As medidas ficam em fotos-dos-anos.json, gerado por migracao-wordpress/_ferramentas/prepara_fotos.py.

export type FotoDoAno = { src: string; largura: number; altura: number; alt: string; legenda: string };
export type Video = { titulo: string; href: string };

type Caminho = keyof typeof medidas;

const foto = (src: Caminho, alt: string, legenda: string): FotoDoAno => ({ src, ...medidas[src], alt, legenda });

export const fotosPorAno: Record<number, FotoDoAno[]> = {
  2000: [
    foto(
      "/anos/2000.jpg",
      "Avião branco sobre uma mesa, com integrantes da equipe ao redor, na inspeção da competição",
      "O avião de 2000, na inspeção da competição.",
    ),
  ],
  2001: [
    foto(
      "/historia/aerolovers-2001.jpg",
      "Montagem de duas fotos: os dois integrantes da AeroLovers segurando a asa do avião, e os dois na competição ao lado do avião de número 26",
      "Izabelle Soares e Mateus Frois, a AeroLovers de 2001.",
    ),
    foto(
      "/anos/2001-aviao.jpg",
      "Avião branco de cauda vermelha, com o número 10, pousado no asfalto",
      "O avião com o nº 10, o número do ITA na East de 2001.",
    ),
  ],
  2002: [
    foto(
      "/historia/herdeiros-2002.jpg",
      "Avião da Herdeiros de Prandtl na pista, com integrantes da equipe ao lado",
      "Herdeiros de Prandtl, em 2002.",
    ),
  ],
  2003: [
    foto(
      "/historia/quinze-bis-2003.jpg",
      "Equipe 15-Bis reunida na pista ao pôr do sol, com o avião à frente",
      "Equipe 15-Bis, em 2003.",
    ),
    foto(
      "/anos/2003-aberta.jpg",
      "Três pessoas carregam um avião amarelo pela pista",
      "O primeiro avião da Leviatã, em 2003.",
    ),
    foto(
      "/anos/2003-regular.jpg",
      "Avião vermelho na pista, com duas pessoas preparando o voo",
      "O avião da 15-Bis, da classe Regular, em 2003.",
    ),
  ],
  2004: [
    foto(
      "/anos/2004-aberta.jpg",
      "Avião branco de cauda azul sobre a grama, junto a um alambrado",
      "O avião da Leviatã campeã de 2004.",
    ),
  ],
  2005: [
    foto(
      "/anos/2005-regular.jpg",
      "Avião branco, azul e amarelo visto através de uma rede de proteção",
      "O avião da classe Regular de 2005.",
    ),
  ],
  2006: [
    foto(
      "/anos/2006-a.jpg",
      "Integrante carrega um avião vermelho pela pista da competição",
      "Na pista da competição, em 2006.",
    ),
    foto("/anos/2006-b.jpg", "Duas pessoas caminham pela pista levando um avião pequeno", "A caminho do voo, em 2006."),
  ],
  2007: [
    foto(
      "/anos/2007-regular.jpg",
      "Avião azul-claro com o número 16 sobre a grama",
      "O avião nº 16 da 100 Limites, Melhor Projeto de 2007.",
    ),
    foto("/anos/2007-aberta.jpg", "Avião de asa clara sobre uma bancada", "O avião da classe Aberta de 2007."),
  ],
  2008: [
    foto(
      "/anos/2008-regular.jpg",
      "Avião vermelho com o número 51 sobre a grama",
      "O avião nº 51 da 100 Limites, 3º lugar em 2008.",
    ),
  ],
  2009: [
    foto(
      "/anos/2009-asa-voadora.jpg",
      "Asa voadora verde de pontas amarelas, com o número 43, no chão da área das equipes",
      "A asa voadora nº 43 da 100 Limites, em 2009.",
    ),
    foto(
      "/anos/2009-equipe.jpg",
      "Equipe de camisas vermelhas reunida, segurando partes dos aviões",
      "A equipe na competição de 2009.",
    ),
    foto("/anos/2009-aberta.jpg", "Avião azul de cauda comprida na pista", "O avião da Leviatã de 2009."),
    foto(
      "/anos/2009-micro.jpg",
      "Avião pequeno e verde no chão, ao lado de uma pessoa em pé",
      "O avião da classe Micro de 2009.",
    ),
  ],
  2010: [
    foto(
      "/historia/leviata-2010.jpg",
      "Equipe do ITA posa em frente às tendas da competição, com um avião grande e laranja no chão à frente",
      "Equipe do ITA na SAE Brasil AeroDesign de 2010.",
    ),
    foto("/anos/2010-aberta.jpg", "Avião alaranjado de cauda dupla na pista", "O avião da Leviatã campeã de 2010."),
    foto("/anos/2010-aviao.jpg", "Avião verde translúcido de cauda dupla no chão", "Outro avião do ITA em 2010."),
  ],
  2011: [
    foto(
      "/anos/2011-equipe.jpg",
      "Equipe de camisas azuis comemora com as partes de um avião vermelho",
      "A equipe na competição de 2011.",
    ),
    foto(
      "/anos/2011-aberta.jpg",
      "Avião vermelho de asa comprida e cauda dupla na pista",
      "O avião da Leviatã campeã de 2011.",
    ),
    foto(
      "/anos/2011-regular.jpg",
      "Avião vermelho na grama, com prédios ao fundo",
      "O avião da classe Regular de 2011.",
    ),
    foto(
      "/anos/2011-micro.jpg",
      "Avião pequeno e branco no chão, com uma caixa plástica ao lado",
      "O avião da Feng, da classe Micro, em 2011.",
    ),
  ],
  2012: [
    foto(
      "/historia/east-2012.jpg",
      "Equipe Leviatã no gramado, com a bandeira do Brasil e o avião erguido acima das cabeças",
      "Leviatã na SAE Aero Design East de 2012.",
    ),
    foto(
      "/anos/2012-regular.jpg",
      "Avião vermelho e amarelo com o número 18, visto de cima",
      "O avião nº 18 da 100 Limites, em 2012.",
    ),
    foto(
      "/anos/2012-micro.jpg",
      "Integrante lança à mão um avião pequeno, com a pista ao fundo",
      "Lançamento à mão do avião da Feng, em 2012.",
    ),
  ],
  2013: [
    foto("/historia/leviata-2013.jpg", "Avião grande, vermelho e amarelo, parado na pista", "O avião da Leviatã de 2013."),
    foto(
      "/anos/2013-equipe.jpg",
      "Equipe de camisas azuis atrás de um avião vermelho de asa muito comprida",
      "A Leviatã com o avião de 2013.",
    ),
    foto("/anos/2013-micro.jpg", "Avião azul-escuro sobre uma bancada de oficina", "O avião da Feng de 2013, na oficina."),
  ],
  2014: [
    foto("/anos/2014-voo.jpg", "Avião vermelho e amarelo em voo", "O avião da Leviatã em voo, em 2014."),
    foto(
      "/anos/2014-premiacao.jpg",
      "Equipe comemora no palco da premiação, com troféus erguidos",
      "A equipe na premiação de 2014.",
    ),
  ],
  2015: [
    foto(
      "/historia/leviata-2015.jpg",
      "Equipe Leviatã sob o pórtico da SAE Brasil AeroDesign, com o avião no chão à frente",
      "Leviatã na SAE Brasil AeroDesign de 2015.",
    ),
    foto(
      "/anos/2015-aviao.jpg",
      "Avião azul e amarelo no chão, na área da competição",
      "O avião da Leviatã campeã de 2015.",
    ),
    foto(
      "/anos/2015-avioes.jpg",
      "Dois aviões no chão de um galpão: um vermelho e branco à frente e um azul e amarelo atrás",
      "O Vermelhinho, à frente, e o Azulão, os aviões de 2015.",
    ),
    foto(
      "/anos/2015-equipe.jpg",
      "Equipe reunida atrás de uma mesa com o avião, sob a tenda da competição",
      "A Leviatã na competição de 2015.",
    ),
  ],
  2016: [
    foto(
      "/anos/2016-east-equipe.jpg",
      "Equipe posa com o avião erguido em um aeródromo, com um lago ao fundo",
      "A Leviatã na SAE Aero Design East de 2016, no Texas.",
    ),
    foto(
      "/anos/2016-leviata-asa-voadora.jpg",
      "Asa voadora vermelha e amarela com o número 101, no chão de concreto, vista de cima",
      "A asa voadora nº 101 da Leviatã, na competição de 2016.",
    ),
    foto(
      "/anos/2016-east-voo.jpg",
      "Avião de cauda verde e amarela em voo contra o céu azul",
      "O avião da Leviatã em voo na East de 2016.",
    ),
    foto(
      "/historia/tiamat-2016.jpg",
      "Sete integrantes da Tiamat na pista, com o biplano à frente",
      "Tiamat nos voos do torneio de acesso, em 2016.",
    ),
    foto(
      "/anos/2016-east-brasil.jpg",
      "Grupo grande reunido no gramado, com aviões e a bandeira do Brasil à frente",
      "Com a bandeira do Brasil na East de 2016.",
    ),
  ],
  2017: [
    foto(
      "/anos/2017-leviata-asa-voadora.jpg",
      "Asa voadora azul, com as pontas amarelas, atravessada na cabeceira de uma pista",
      "A asa voadora da Leviatã na pista, em setembro de 2017.",
    ),
    foto(
      "/anos/2017-leviata-motores.jpg",
      "A mesma asa azul vista de lado, com quatro pares de motores sob a asa",
      "Os oito motores elétricos sob a asa de 2017.",
    ),
    foto(
      "/anos/2017-montenegro-equipe.jpg",
      "Nove integrantes posam na pista da competição atrás do avião amarelo da Montenegro",
      "A Montenegro de volta à competição, em 2017.",
    ),
    foto(
      "/anos/2017-montenegro-aviao.jpg",
      "Avião de asa amarela e cauda azul no chão, com o número 45 e os adesivos dos patrocinadores",
      "O avião nº 45 da Montenegro, em 2017.",
    ),
  ],
  2018: [
    foto(
      "/anos/2018-leviata-asa-voadora.jpg",
      "Asa voadora azul e amarela, com a hélice na frente, correndo na pista",
      "A asa voadora da Leviatã em voo de teste, em outubro de 2018. Foto: Saulo Zonfrilli.",
    ),
    foto(
      "/anos/2018-leviata-na-pista.jpg",
      "A mesma asa voadora azul e amarela, vista de trás, na pista",
      "A asa voadora de 2018 vista de trás. Foto: Saulo Zonfrilli.",
    ),
  ],
  2019: [
    foto(
      "/anos/2019-premiacao.jpg",
      "Integrantes das equipes do ITA no palco da premiação, com o troféu à frente e um avião erguido",
      "As equipes do ITA na premiação de 2019, com o troféu da Leviatã.",
    ),
    foto(
      "/anos/2019-leviata-inspecao.jpg",
      "Asa azul e amarela sobre uma mesa, com integrantes ao redor, na área de inspeção da competição",
      "A asa da Leviatã na inspeção, em 2019.",
    ),
    foto(
      "/anos/2019-montenegro-equipe.jpg",
      "Oito integrantes posam atrás de um biplano azul, em frente a um mural com a bandeira do Brasil",
      "A Montenegro de 2019 com o biplano.",
    ),
  ],
  2020: [
    foto(
      "/anos/2020-east-equipe.jpg",
      "Equipe posa com a bandeira do Brasil e o avião, em frente a um caça F-14 exposto ao ar livre",
      "A Leviatã na SAE Aero Design East de 2020, em Lakeland, na Flórida.",
    ),
    foto(
      "/anos/2020-leviata-projeto.jpg",
      "Desenho em computador de um avião de asa longa, com a estrutura interna à mostra",
      "O projeto da Leviatã para a competição de 2020, disputada à distância.",
    ),
  ],
  2022: [
    foto(
      "/east/east2022.jpeg",
      "Equipe Leviatã com o avião e a bandeira do Brasil, em um gramado à beira de um lago",
      "Leviatã na SAE Aero Design East de 2022.",
    ),
    foto(
      "/east/east6.jpg",
      "Oito integrantes posam atrás do avião azul e amarelo, sob uma cobertura de tela",
      "A Leviatã com o avião de 2022.",
    ),
    foto(
      "/east/east3.jpeg",
      "Ponta de asa azul com a bandeira do Brasil e o número 242",
      "O nº 242, o número do ITA na East de 2022.",
    ),
  ],
  2023: [
    foto(
      "/anos/2023-montenegro-acesso.jpg",
      "Dois integrantes medem com uma trena a envergadura do avião azul e amarelo, apoiado no chão",
      "A Montenegro confere a envergadura do avião do torneio de acesso, em 2023.",
    ),
    // Esta foto já estava no repositório desde 2024, sem uso. É a IMG-20230930-WA0056 da Galeria
    // do Drive (2023, pasta "MTN TA").
    foto(
      "/mtn/mtn.jpg",
      "Avião azul e amarelo no chão de concreto, visto de cima, com a estrutura da asa aparente",
      "O avião da Montenegro para o torneio de acesso de 2023.",
    ),
  ],
  2024: [
    foto(
      "/anos/2024-montenegro-voo.jpg",
      "Avião azul e amarelo com o número 51 na cauda, rente à pista, com os prédios da cidade ao fundo",
      "O nº 51 da Montenegro rente à pista, na competição de 2024. Foto: Gerson Fujiki.",
    ),
    foto(
      "/anos/2024-montenegro-pista.jpg",
      "Dois integrantes de camiseta azul ao lado do avião nº 51, com os fiscais da competição em volta",
      "A Montenegro e os fiscais da competição com o avião, em 2024. Foto: Gerson Fujiki.",
    ),
  ],
  2025: [
    foto(
      "/anos/2025-montenegro-asa-voadora.jpg",
      "Asa voadora azul com as derivas vermelhas nas pontas, em voo, com o trem de pouso à mostra",
      "A asa voadora nº 18 da Montenegro em voo na competição de 2025. Foto: Caio Melo.",
    ),
  ],
  2026: [
    foto(
      "/vaquinha/equipe-2026.jpg",
      "Equipe AeroDesign ITA na pista da SAE Brasil AeroDesign 2026, com o avião erguido e a bandeira da equipe",
      "Equipe na SAE Brasil AeroDesign de 2026.",
    ),
    foto(
      "/vaquinha/voo-2026.jpg",
      "Avião da equipe em voo baixo sobre a pista durante a competição",
      "O avião de 2026 em voo na competição.",
    ),
  ],
};

// Vídeos que o site antigo citava e que seguiam no ar em 18/12/2026 (conferência do Gilvan em
// migracao-wordpress/conteudo_externo.md). São links para o YouTube; nenhum fica guardado aqui.
export const videosPorAno: Record<number, Video[]> = {
  2001: [{ titulo: "A equipe AeroLovers", href: "https://www.youtube.com/watch?v=NwAbUU20xzw" }],
  2010: [
    { titulo: "Filme da competição de 2010", href: "https://www.youtube.com/watch?v=0Qvv2UJ7FKM" },
    { titulo: "A Feng, equipe nº 94", href: "https://www.youtube.com/watch?v=EvL5TIgm6G0" },
  ],
  2012: [{ titulo: "O avião da Leviatã na East de 2012", href: "https://www.youtube.com/watch?v=11GGajCBLLM" }],
  2015: [{ titulo: "Voo do protótipo da Leviatã de 2015", href: "https://www.youtube.com/watch?v=MIR8TaxzJMk" }],
  2016: [
    {
      titulo: "Voo de teste do Canarinho, o avião da East de 2016",
      href: "https://www.youtube.com/watch?v=uyJBC6RmJa8",
    },
  ],
  // "Body Freedom Flutter - AeroDesign ITA 2017", no canal da equipe no YouTube.
  2017: [{ titulo: "O flutter da asa voadora de 2017", href: "https://www.youtube.com/watch?v=S1-OYP9_seQ" }],
};

/** Todos os anos em que o ITA esteve na competição, em ordem. */
export const anos = Array.from(new Set(resultadosNacionais.map((r) => r.ano))).sort((a, b) => a - b);

/** Os anos de um momento da linha do tempo: "2010 e 2011" vale para 2010 e para 2011. */
export const anosDoMomento = (momento: Momento) => (momento.ano.match(/\d{4}/g) ?? []).map(Number);

/** Os momentos da linha do tempo que falam de um ano. */
export const momentosDoAno = (ano: number) =>
  capitulos.flatMap((capitulo) => capitulo.momentos.filter((momento) => anosDoMomento(momento).includes(ano)));

/** A fase da história em que um ano cai. */
export const capituloDoAno = (ano: number) => capitulos.find((c) => ano >= c.inicio && ano <= c.fim);

/** Os anos que têm foto, com a capa de cada um: é a galeria. */
export const capas = anos.filter((ano) => fotosPorAno[ano]?.length).map((ano) => ({ ano, foto: fotosPorAno[ano][0] }));
