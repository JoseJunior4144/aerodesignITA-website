import type { StaticImageData } from "next/image";
import foto2000 from "../../public/anos/2000.jpg";
import foto2004 from "../../public/anos/2004-aberta.jpg";
import foto2007 from "../../public/anos/2007-regular.jpg";
import foto2008 from "../../public/anos/2008-regular.jpg";
import fotoAsaVoadora2009 from "../../public/anos/2009-asa-voadora.jpg";
import foto2014Premiacao from "../../public/anos/2014-premiacao.jpg";
import fotoAsaVoadora2017 from "../../public/anos/2017-leviata-asa-voadora.jpg";
import fotoMontenegro2017 from "../../public/anos/2017-montenegro-equipe.jpg";
import fotoAsaVoadora2018 from "../../public/anos/2018-leviata-asa-voadora.jpg";
import fotoPremiacao2019 from "../../public/anos/2019-premiacao.jpg";
import fotoEast2020 from "../../public/anos/2020-east-equipe.jpg";
import fotoProjeto2020 from "../../public/anos/2020-leviata-projeto.jpg";
import fotoMontenegro2023 from "../../public/anos/2023-montenegro-acesso.jpg";
import fotoMontenegro2024 from "../../public/anos/2024-montenegro-voo.jpg";
import fotoAsaVoadora2025 from "../../public/anos/2025-montenegro-asa-voadora.jpg";
import foto2014Voo from "../../public/anos/2014-voo.jpg";
import fotoEast2016 from "../../public/anos/2016-east-equipe.jpg";
import fotoAsaVoadora2016 from "../../public/anos/2016-leviata-asa-voadora.jpg";
import fotoEast2022 from "../../public/east/east2022.jpeg";
import fotoAeroLovers from "../../public/historia/aerolovers-2001.jpg";
import fotoEast2012 from "../../public/historia/east-2012.jpg";
import fotoHerdeiros from "../../public/historia/herdeiros-2002.jpg";
import fotoLeviata2010 from "../../public/historia/leviata-2010.jpg";
import fotoLeviata2013 from "../../public/historia/leviata-2013.jpg";
import fotoLeviata2015 from "../../public/historia/leviata-2015.jpg";
import foto15Bis from "../../public/historia/quinze-bis-2003.jpg";
import fotoEquipe2026 from "../../public/vaquinha/equipe-2026.jpg";
import fotoVoo2026 from "../../public/vaquinha/voo-2026.jpg";

// A história da equipe (página /historia): a linha do tempo, contada pelos momentos de cada fase.
// As conquistas (pódios, menções, categorias e a tabela completa) ficam na página /conquistas.
//
// De onde vem cada coisa:
// - As colocações e as menções são as de src/data/resultados.ts, conferidas nos arquivos oficiais.
// - Os fatos de bastidor e as frases entre aspas vêm do site antigo da equipe (WordPress, 2011 a
//   2018): a página "Histórico", os posts "Resgate Histórico" #1 a #3 e os posts de cada temporada.
//   As frases estão como foram publicadas; a fonte de cada uma diz o ano do post.
// - Onde o site antigo e o arquivo oficial divergiam, vale o oficial. Exemplo: o site antigo dava
//   2001 como o ano do primeiro título; a classificação oficial de 2000 já traz o ITA em 1º.
// - Vêm do relato do Gilvan, de 19/12/2026: a asa de 2017 que deu flutter, com 6 m de envergadura
//   (maior que o avião de 5 m de 2013) e uma das maiores da competição, a asa voadora de 2009
//   como a primeira da equipe, os aviões de 2020 e 2021 projetados à distância e a volta da asa
//   voadora em 2025, com a equipe toda em um só projeto. O relato é a pista; o texto conta o fato
//   com o que os resultados e as fotos mostram, sem repetir as palavras dele.
// - A East de um ano se disputa com a vaga conquistada no Brasil no ano anterior. A de 2022 veio
//   com o vice de 2021: a mesma escola venceu a Regular e a Advanced (classificações oficiais de
//   2021) e, segundo o Gilvan, só podia ir por uma das classes; foi pela Regular.
// - Em 2020 e 2021 a competição brasileira foi a "Etapa Competição de Projeto": a classificação
//   oficial de 2021 só tem notas de relatório e de apresentação, e o comunicado SAEMS008-20
//   anuncia os vencedores da etapa de projeto de 2020.
// - Por decisão da equipe (19/12/2026), só os dois integrantes da AeroLovers são citados pelo nome.

export type Foto = { src: StaticImageData; alt: string; legenda: string };

export type Momento = {
  /** Ano ou anos do momento, como aparecem na página: "2001", "2010 e 2011". */
  ano: string;
  titulo: string;
  texto: string;
  /** Frase do site antigo da equipe, como foi publicada. */
  citacao?: { texto: string; fonte: string };
  foto?: Foto;
  /** Segunda foto do momento. Quando existe, as duas ficam lado a lado, embaixo do texto. */
  outraFoto?: Foto;
  /** Vídeo que mostra o momento; o link aparece junto do "Mais sobre o ano". */
  video?: { rotulo: string; href: string };
};

export type Capitulo = {
  /** Âncora do capítulo na página: /historia#leviata. */
  id: string;
  titulo: string;
  /** Primeiro e último ano da fase. */
  inicio: number;
  fim: number;
  momentos: Momento[];
};

export const capitulos: Capitulo[] = [
  {
    id: "inicio",
    titulo: "O início",
    inicio: 2000,
    fim: 2005,
    momentos: [
      {
        ano: "2000",
        titulo: "Estreia com título",
        texto:
          "O pessoal da turma 01 levou o ITA ao AeroDesign pela primeira vez. A Aer-2001 venceu a classe Regular logo na estreia.",
        foto: {
          src: foto2000,
          alt: "Avião branco sobre uma mesa, com integrantes da equipe ao redor, na inspeção da competição",
          legenda: "O avião de 2000, na inspeção da competição.",
        },
      },
      {
        ano: "2001",
        titulo: "Uma equipe de dois",
        texto:
          "A AeroLovers tinha só dois integrantes, o casal de namorados Izabelle Soares e Mateus Frois, e ganhou a competição nacional. Meses antes, a Aer-2001 tinha levado o título de 2000 à SAE Aero Design East, nos Estados Unidos, e voltado vice-campeã.",
        foto: {
          src: fotoAeroLovers,
          alt: "Montagem de duas fotos: os dois integrantes da AeroLovers segurando a asa do avião, e os dois na competição ao lado do avião de número 26",
          legenda: "Izabelle Soares e Mateus Frois, a AeroLovers de 2001.",
        },
      },
      {
        ano: "2002",
        titulo: "Pódio na Flórida",
        texto:
          "Com o título de 2001, a equipe foi à East inscrita como Bandeirante e ficou em 3º lugar. No Brasil, a Herdeiros de Prandtl terminou em 5º entre cerca de 50 equipes.",
        foto: {
          src: fotoHerdeiros,
          alt: "Avião da Herdeiros de Prandtl na pista, com integrantes da equipe ao lado",
          legenda: "Herdeiros de Prandtl, em 2002.",
        },
      },
      {
        ano: "2003",
        titulo: "A primeira capitã",
        texto:
          "A 15-Bis foi a primeira equipe do ITA com uma capitã. No mesmo ano a Leviatã estreou na classe Aberta e já ficou em 3º lugar.",
        foto: {
          src: foto15Bis,
          alt: "Equipe 15-Bis reunida na pista ao pôr do sol, com o avião à frente",
          legenda: "Equipe 15-Bis, em 2003.",
        },
      },
      {
        ano: "2004",
        titulo: "O primeiro título da Leviatã",
        texto: "A Leviatã venceu a classe Aberta e, com a vaga, ficou em 4º lugar na East de 2005.",
        foto: {
          src: foto2004,
          alt: "Avião branco de cauda azul sobre a grama, junto a um alambrado",
          legenda: "O avião da Leviatã campeã de 2004.",
        },
      },
    ],
  },
  {
    id: "excelencia",
    titulo: "Busca por excelência",
    inicio: 2006,
    fim: 2009,
    momentos: [
      {
        ano: "2007",
        titulo: "O melhor projeto da competição",
        texto:
          "A Hovergama ficou em 7º lugar na classe Regular. A 100 Limites terminou longe do pódio, mas levou o prêmio de Melhor Projeto.",
        citacao: {
          texto: "A então jovem equipe 100 Limites obteve o melhor projeto de todos os aviões da competição.",
          fonte: "site da equipe, 2012",
        },
        foto: {
          src: foto2007,
          alt: "Avião azul-claro com o número 16 sobre a grama",
          legenda: "O avião nº 16 da 100 Limites, em 2007.",
        },
      },
      {
        ano: "2008",
        titulo: "De volta ao pódio",
        texto: "A 100 Limites ficou em 3º lugar na classe Regular.",
        foto: {
          src: foto2008,
          alt: "Avião vermelho com o número 51 sobre a grama",
          legenda: "O avião nº 51 da 100 Limites, em 2008.",
        },
      },
      {
        ano: "2009",
        titulo: "A primeira asa voadora",
        texto:
          "O ITA levou quatro equipes à competição. A 100 Limites foi com a primeira asa voadora da equipe e recebeu as menções de Projeto Inovador e Ousadia. Os voos não saíram como esperado, mas a No Limite ficou em 3º lugar na classe Micro, que estreava naquele ano.",
        citacao: {
          texto: "Com destaque para o projeto da 100 Limites, que levou uma asa voadora para a competição.",
          fonte: "site da equipe, 2012",
        },
        foto: {
          src: fotoAsaVoadora2009,
          alt: "Asa voadora verde de pontas amarelas, com o número 43, no chão da área das equipes",
          legenda: "A asa voadora nº 43 da 100 Limites, em 2009.",
        },
      },
    ],
  },
  {
    id: "leviata",
    titulo: "A era da Leviatã",
    inicio: 2010,
    fim: 2022,
    momentos: [
      {
        ano: "2010 e 2011",
        titulo: "Bicampeã",
        texto:
          "A Leviatã venceu a classe Aberta dois anos seguidos, e cada título valeu uma ida à East. Na de 2011 ficou em 5º lugar, com o 3º melhor relatório de projeto.",
        foto: {
          src: fotoLeviata2010,
          alt: "Equipe do ITA posa em frente às tendas da competição, com um avião grande e laranja no chão à frente",
          legenda: "Equipe do ITA na SAE Brasil AeroDesign de 2010.",
        },
      },
      {
        ano: "2012",
        titulo: "Dessa vez com caneco",
        texto: "Na East, na Geórgia, a Leviatã ficou em 3º lugar na classe Advanced.",
        citacao: {
          texto:
            "A equipe Leviatã retornou ao Brasil na terça-feira da semana passada, dessa vez com troféu de terceiro lugar em mãos, e ele foi mais do que merecido.",
          fonte: "blog da equipe, 2012",
        },
        foto: {
          src: fotoEast2012,
          alt: "Equipe Leviatã no gramado, com a bandeira do Brasil e o avião erguido acima das cabeças",
          legenda: "Leviatã na SAE Aero Design East de 2012.",
        },
      },
      {
        ano: "2013",
        titulo: "O monstro de 5 metros",
        texto:
          "A Leviatã levou um avião de 5 metros de envergadura à competição. Ele não validou nenhum voo de classificação, e mesmo assim a equipe terminou em 2º lugar, com o melhor projeto e a melhor apresentação.",
        citacao: {
          texto: "O desafio era carregar alguns litros de água, nós queríamos carregar uma caixa d'água!",
          fonte: "blog da equipe, 2013",
        },
        foto: {
          src: fotoLeviata2013,
          alt: "Avião grande, vermelho e amarelo, parado na pista",
          legenda: "O avião da Leviatã de 2013.",
        },
      },
      {
        ano: "2014",
        titulo: "Quebra o jejum, voa e emociona",
        texto:
          "O regulamento novo limitou o peso vazio a 3 kg. Nos corredores da competição, o apelido era “avião de regular com motorzão”. A Leviatã voltou a voar e ficou em 3º lugar.",
        citacao: {
          texto:
            "A equipe conseguiu um 3º Lugar, mas o maior prêmio foi a formação de um grupo muito unido, que vai entrar em 2015 com tudo!",
          fonte: "blog da equipe, 2014",
        },
        foto: {
          src: foto2014Voo,
          alt: "Avião vermelho e amarelo em voo",
          legenda: "O avião da Leviatã em voo, em 2014.",
        },
        outraFoto: {
          src: foto2014Premiacao,
          alt: "Equipe comemora no palco da premiação, com troféus erguidos",
          legenda: "A equipe na premiação de 2014.",
        },
      },
      {
        ano: "2015",
        titulo: "Vitória!",
        texto:
          "A Leviatã entrou em 2015 com tudo: Melhor Projeto, Maior Acuracidade, Maior Peso Carregado (14,1 kg em um avião de 3 kg) e o 1º lugar na classe Advanced.",
        foto: {
          src: fotoLeviata2015,
          alt: "Equipe Leviatã sob o pórtico da SAE Brasil AeroDesign, com o avião no chão à frente",
          legenda: "Leviatã na SAE Brasil AeroDesign de 2015.",
        },
      },
      {
        ano: "2016",
        titulo: "Texas",
        texto:
          "Com o título de 2015, a Leviatã foi à East, em Fort Worth. Eram 72 equipes de 8 países, e ela terminou em 8º lugar entre as 19 da classe Advanced. No Brasil, competiu com uma asa voadora e ficou em 4º lugar. A Tiamat disputou o torneio de acesso com um biplano laminado em fibra de carbono, algo inédito na equipe.",
        foto: {
          src: fotoEast2016,
          alt: "Equipe posa com o avião erguido em um aeródromo, com um lago ao fundo",
          legenda: "A Leviatã na SAE Aero Design East de 2016, no Texas.",
        },
        // A foto da Tiamat, que ficava aqui, continua na página de 2016.
        outraFoto: {
          src: fotoAsaVoadora2016,
          alt: "Asa voadora vermelha e amarela com o número 101, no chão de concreto, vista de cima",
          legenda: "A asa voadora nº 101 da Leviatã, na competição de 2016.",
        },
      },
      {
        ano: "2017",
        titulo: "A asa que deu flutter",
        texto:
          "A asa voadora de 2017 tinha 6 metros de envergadura (1 metro a mais que o avião de 2013) e foi uma das maiores aeronaves da história da competição. Tinha oito motores elétricos e ficou conhecida pelo flutter. O projeto levou o prêmio de Melhor Projeto, e a Leviatã terminou em 4º lugar. No mesmo ano, a Montenegro voltou à classe Regular.",
        foto: {
          src: fotoAsaVoadora2017,
          alt: "Asa voadora azul, com as pontas amarelas, atravessada na cabeceira de uma pista",
          legenda: "A asa voadora da Leviatã na pista, em setembro de 2017.",
        },
        outraFoto: {
          src: fotoMontenegro2017,
          alt: "Nove integrantes posam na pista da competição atrás do avião amarelo da Montenegro",
          legenda: "A Montenegro de volta à competição, em 2017.",
        },
        // "Body Freedom Flutter - AeroDesign ITA 2017", no canal da equipe no YouTube.
        video: { rotulo: "Ver o vídeo do flutter", href: "https://www.youtube.com/watch?v=S1-OYP9_seQ" },
      },
      {
        ano: "2018",
        titulo: "Nasce a Bismarck",
        texto:
          "A equipe da classe Micro foi montada só com quem estava entrando no AeroDesign naquele ano. Disputou o torneio de acesso e estreou na competição em 2019. A Leviatã foi de asa voadora de novo e ficou em 3º lugar.",
        foto: {
          src: fotoAsaVoadora2018,
          alt: "Asa voadora azul e amarela, com a hélice na frente, correndo na pista",
          legenda: "A asa voadora da Leviatã em voo de teste, em outubro de 2018. Foto: Saulo Zonfrilli.",
        },
      },
      {
        ano: "2019",
        titulo: "Três equipes e mais um título",
        texto:
          "O ITA foi à competição com três equipes, uma em cada classe. A Leviatã venceu a Advanced e levou a Melhor Apresentação Oral. A Bismarck estreou na Micro.",
        foto: {
          src: fotoPremiacao2019,
          alt: "Integrantes das equipes do ITA no palco da premiação, com o troféu à frente e um avião erguido",
          legenda: "As equipes do ITA na premiação de 2019, com o troféu da Leviatã.",
        },
      },
      {
        ano: "2020 e 2021",
        titulo: "East na Flórida e dois vices à distância",
        texto:
          "Com a vaga do título, a Leviatã foi à East de 2020, na Flórida, e ficou em 7º lugar. Logo depois veio a pandemia. Em 2020 e 2021 a disputa no Brasil foi a Competição de Projeto, só com relatório e apresentação, e os aviões foram projetados à distância. A Leviatã foi vice-campeã nos dois anos.",
        foto: {
          src: fotoEast2020,
          alt: "Equipe posa com a bandeira do Brasil e o avião, em frente a um caça F-14 exposto ao ar livre",
          legenda: "A Leviatã na SAE Aero Design East de 2020, em Lakeland, na Flórida.",
        },
        outraFoto: {
          src: fotoProjeto2020,
          alt: "Desenho em computador de um avião de asa longa, com a estrutura interna à mostra",
          legenda: "O projeto da Leviatã para a competição de 2020, disputada à distância.",
        },
      },
      // 2022 fecha a fase da Leviatã, e não abre a da Regular: pedido do Gilvan em 19/12/2026.
      {
        ano: "2022",
        titulo: "A última temporada da Leviatã",
        texto:
          "A campeã da Advanced de 2021 também tinha vencido a Regular e só podia ir à East por uma das classes. Foi pela Regular, e a vaga da Advanced ficou com a Leviatã, que tinha sido vice. No Texas, a equipe ficou em 9º lugar, com o 3º melhor desempenho de missão. No Brasil, terminou em 5º lugar.",
        foto: {
          src: fotoEast2022,
          alt: "Equipe Leviatã com o avião e a bandeira do Brasil, em um gramado à beira de um lago",
          legenda: "Leviatã na SAE Aero Design East de 2022.",
        },
      },
    ],
  },
  {
    id: "regular",
    titulo: "De volta à Regular",
    inicio: 2023,
    fim: 2026,
    momentos: [
      {
        ano: "2023",
        titulo: "Recomeço pelo torneio de acesso",
        texto: "A Montenegro voltou a competir e ficou em 4º lugar no torneio de acesso.",
        foto: {
          src: fotoMontenegro2023,
          alt: "Dois integrantes medem com uma trena a envergadura do avião azul e amarelo, apoiado no chão",
          legenda: "A Montenegro confere a envergadura do avião do torneio de acesso, em 2023.",
        },
      },
      {
        ano: "2024",
        titulo: "A Montenegro volta à Regular",
        texto:
          "Depois de cinco anos sem um avião do ITA na classe Regular, a Montenegro voltou e ficou em 18º lugar. Na Micro, a Bismarck levou a menção de Menor Volume de Caixa.",
        foto: {
          src: fotoMontenegro2024,
          alt: "Avião azul e amarelo com o número 51 na cauda, rente à pista, com os prédios da cidade ao fundo",
          legenda: "O nº 51 da Montenegro rente à pista, na competição de 2024. Foto: Gerson Fujiki.",
        },
      },
      {
        ano: "2025",
        titulo: "A volta da asa voadora",
        texto:
          "Com a equipe toda em um só projeto, a Montenegro voltou a fazer uma asa voadora e subiu do 18º para o 7º lugar. Foi o melhor resultado do ITA na classe Regular desde 2008.",
        foto: {
          src: fotoAsaVoadora2025,
          alt: "Asa voadora azul com as derivas vermelhas nas pontas, em voo, com o trem de pouso à mostra",
          legenda: "A asa voadora nº 18 da Montenegro em voo na competição de 2025. Foto: Caio Melo.",
        },
      },
      {
        ano: "2026",
        titulo: "Vice-campeã, rumo ao mundial",
        texto:
          "A Montenegro ficou em 2º lugar entre 61 equipes e levou duas menções: Maior Acuracidade e Maior Eficiência Estrutural. Foi o melhor resultado na classe Regular desde o título de 2001 e valeu a vaga na SAE Aero Design East 2027.",
        foto: {
          src: fotoEquipe2026,
          alt: "Equipe AeroDesign ITA na pista da SAE Brasil AeroDesign 2026, com o avião erguido e a bandeira da equipe",
          legenda: "Equipe na SAE Brasil AeroDesign de 2026.",
        },
        outraFoto: {
          src: fotoVoo2026,
          alt: "Avião da equipe em voo baixo sobre a pista durante a competição",
          legenda: "O avião de 2026 em voo na competição.",
        },
      },
    ],
  },
];
