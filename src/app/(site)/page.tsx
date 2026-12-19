import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { apoio } from "@/data/apoiadores";
import { podiosEast, podiosNacionais, titulosNacionais, type Resultado } from "@/data/resultados";
import { campanha } from "@/data/vaquinha";
import id from "@/styles/identidade.module.css";
import fotoEast from "../../../public/east/east2022.jpeg";
import fotoEquipe from "../../../public/vaquinha/equipe-2026.jpg";
import fotoVoo from "../../../public/vaquinha/voo-2026.jpg";
import styles from "./page.module.css";

const DESCRICAO =
  "Equipe de AeroDesign do Instituto Tecnológico de Aeronáutica. Vice-campeã da classe Regular na SAE Brasil AeroDesign 2026 e classificada para a SAE Aero Design East 2027, na Flórida.";

export const metadata: Metadata = {
  title: "AeroDesign ITA",
  description: DESCRICAO,
  alternates: { canonical: "/" },
  openGraph: {
    title: "AeroDesign ITA",
    description: DESCRICAO,
    url: "/",
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/vaquinha/equipe-2026.jpg",
        width: 1600,
        height: 1067,
        alt: "Equipe AeroDesign ITA na pista da SAE Brasil AeroDesign 2026",
      },
    ],
  },
};

// Total de equipes na classificação final da classe Regular da 28ª SAE Brasil AeroDesign.
const EQUIPES_NA_CLASSE = 61;

const emReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const emLista = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

/** [2000, 2001] vira "2000 e 2001". */
const anosDe = (resultados: Resultado[]) => emLista.format(resultados.map((r) => String(r.ano)));

/** "2026-12-17" vira "17/12/2026", sem passar por fuso horário. */
function dataPorExtenso(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function Home() {
  const titulosRegular = titulosNacionais.filter((r) => r.classe === "Regular");
  const titulosAberta = titulosNacionais.filter((r) => r.classe === "Aberta" || r.classe === "Advanced");
  const segundosEast = podiosEast.filter((r) => r.posicao === 2);
  const terceirosEast = podiosEast.filter((r) => r.posicao === 3);

  const numeros = [
    { valor: titulosNacionais.length, rotulo: "títulos brasileiros" },
    { valor: podiosNacionais.length, rotulo: "pódios na SAE Brasil AeroDesign" },
    { valor: podiosEast.length, rotulo: "pódios nos Estados Unidos" },
  ];

  return (
    <main>
      {/* Abertura do site de 2024: o fundo amarelo e o título são os originais. O texto de
          boas-vindas é o original com um ajuste, combinado com o Gilvan em 19/12/2026. */}
      <section className={styles.abertura}>
        <div className={id.miolo}>
          <h1 className={styles.aberturaTitulo}>Explorando os céus com a AeroDesign ITA</h1>
          <p className={styles.aberturaTexto}>
            Bem-vindos à Aero! Somos uma equipe de estudantes de engenharia do ITA, apaixonados por projetar,
            construir e voar aviões. Nossa jornada é de inovação, trabalho em equipe e pura determinação. Voe
            conosco!
          </p>
          <div className={`${id.foto} ${styles.aberturaFoto}`}>
            <Image
              src={fotoEquipe}
              alt="Equipe AeroDesign ITA na pista da SAE Brasil AeroDesign 2026, com o avião erguido e a bandeira da equipe"
              sizes="(min-width: 1120px) 1060px, 100vw"
              placeholder="blur"
              priority
            />
          </div>
        </div>
      </section>

      <section id="resultado-2026" className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Vice-campeã brasileira em 2026</h2>
        <div className={id.regua} />

        <div className={styles.duasColunas}>
          <div>
            <p className={id.secaoTexto}>
              Nossa história na SAE Brasil AeroDesign começa em 2000. Desde então, a cada ano projetamos,
              construímos e testamos em voo um avião cargueiro radiocontrolado para a competição, que reúne
              equipes de universidades de todo o país.
            </p>
            <p className={id.secaoTexto}>
              Em 2026, em São José dos Campos, ficamos em 2º lugar entre as {EQUIPES_NA_CLASSE} equipes da classe
              Regular, com as menções de Maior Eficiência Estrutural e Maior Acuracidade. É o nosso melhor
              resultado nessa classe desde o título de 2001.
            </p>
            {/* Uma frase com o peso e a carga do avião de 2026 entra aqui se a gestão da equipe liberar os números. */}
            <p className={id.secaoTexto}>
              O resultado nos levou ao mundial: a SAE Aero Design East 2027, em Lakeland, na Flórida.
            </p>
          </div>

          <figure className={id.figura}>
            <div className={id.foto}>
              <Image
                src={fotoVoo}
                alt="Avião da equipe em voo baixo sobre a pista durante a competição"
                sizes="(min-width: 900px) 500px, 100vw"
                placeholder="blur"
              />
            </div>
            <figcaption>Voo na SAE Brasil AeroDesign 2026, em São José dos Campos.</figcaption>
          </figure>
        </div>
      </section>

      <section className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Títulos e pódios</h2>
        <div className={id.regua} />

        {/* Cada número vai numa placa em camadas, a mesma do logo no topo. */}
        <ul className={styles.numeros}>
          {numeros.map((numero) => (
            <li key={numero.rotulo} className={styles.numero}>
              <div className={styles.numeroMeio}>
                <div className={styles.numeroFrente}>
                  <p className={styles.numeroValor}>{numero.valor}</p>
                  <p className={styles.numeroRotulo}>{numero.rotulo}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.duasColunas}>
          <div>
            <p className={id.secaoTexto}>
              Os títulos brasileiros vieram em {anosDe(titulosRegular)}, na classe Regular, e em{" "}
              {anosDe(titulosAberta)}, na classe Aberta, que hoje se chama Advanced.
            </p>
            <p className={id.secaoTexto}>
              Nos Estados Unidos, na SAE Aero Design East, a equipe foi vice-campeã em {anosDe(segundosEast)} e
              ficou em 3º lugar em {anosDe(terceirosEast)}.
            </p>
          </div>

          <figure className={id.figura}>
            <div className={id.foto}>
              <Image
                src={fotoEast}
                alt="Equipe Leviatã com o avião e a bandeira do Brasil, em um gramado à beira de um lago"
                sizes="(min-width: 900px) 500px, 100vw"
                placeholder="blur"
              />
            </div>
            <figcaption>Equipe Leviatã na SAE Aero Design East de 2022, no Texas.</figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.faixa}>
        <div className={id.miolo}>
          <h2 className={styles.faixaTitulo}>
            Rumo ao <span>mundial</span>
          </h2>
          {/* As mesmas frases da página da vaquinha. */}
          <p className={styles.faixaTexto}>
            Em março de 2027, vamos levar nosso avião para a SAE Aero Design East, em Lakeland, na Flórida. Para
            essa viagem acontecer, precisamos de ajuda com passagens, hospedagem e o transporte do avião.
          </p>
          <p className={styles.faixaParcial}>
            <strong>{emReais.format(campanha.arrecadado)}</strong> de {emReais.format(campanha.meta)} arrecadados
            {campanha.atualizadoEm && <> até {dataPorExtenso(campanha.atualizadoEm)}</>}.
          </p>
          <div className={id.acoes}>
            <Link href="/vaquinha#doar" className={`${id.botao} ${id.botaoAmarelo}`}>
              Quero doar
            </Link>
            <Link href="/vaquinha" className={`${id.botao} ${id.botaoContornoClaro}`}>
              Ver a campanha
            </Link>
          </div>
        </div>
      </section>

      <section className={`${id.miolo} ${id.secao} ${id.secaoFinal} ${styles.apoio}`}>
        <h2 className={styles.apoioTitulo}>Quem apoia a nossa missão</h2>

        {apoio.map((grupo) => (
          <div key={grupo.titulo} className={styles.apoioGrupo}>
            <h3 className={id.rotulo}>{grupo.titulo}</h3>
            <ul className={styles.apoioLista}>
              {grupo.apoiadores.map((apoiador) => (
                <li key={apoiador.nome}>
                  <Image
                    src={apoiador.logo}
                    alt={apoiador.nome}
                    sizes="260px"
                    className={styles.apoioLogo}
                    data-destaque={apoiador.destaque ? "sim" : undefined}
                    data-comprido={apoiador.comprido ? "sim" : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
