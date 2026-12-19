import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ListaPorAno, lista } from "@/components/Resultados";
import { categorias, east } from "@/data/conquistas";
import {
  ganhaTrofeu,
  podiosEast,
  podiosNacionais,
  resultadosEast,
  resultadosNacionais,
  titulosNacionais,
  type Classe,
  type Resultado,
} from "@/data/resultados";
import id from "@/styles/identidade.module.css";
import fotoEast2012 from "../../../../public/historia/east-2012.jpg";
import styles from "./page.module.css";

const DESCRICAO =
  "Títulos, pódios e menções honrosas da equipe de AeroDesign do ITA na SAE Brasil AeroDesign e na SAE Aero Design East, de 2000 a 2026, com todos os resultados.";

export const metadata: Metadata = {
  title: "Conquistas | AeroDesign ITA",
  description: DESCRICAO,
  alternates: { canonical: "/conquistas" },
  openGraph: {
    title: "Conquistas | AeroDesign ITA",
    description: DESCRICAO,
    url: "/conquistas",
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
  },
};

const unicos = <T,>(itens: T[]) => Array.from(new Set(itens));

/** A categoria de uma classe: "Aberta" e "Advanced" são a mesma, que mudou de nome em 2012. */
const categoriaDe = (classe: Classe) => categorias.find((c) => c.classes.includes(classe))?.curto ?? classe;

/**
 * As menções de uma lista de resultados, agrupadas pelo nome e, dentro de cada uma, pela
 * categoria. A equipe muda de nome de um ano para o outro; a categoria é o que fica.
 */
function mencoesPorNome(resultados: Resultado[]) {
  const porNome = new Map<string, Map<string, number[]>>();

  for (const resultado of resultados) {
    const categoria = categoriaDe(resultado.classe);
    for (const mencao of resultado.mencoes ?? []) {
      const porCategoria = porNome.get(mencao) ?? new Map<string, number[]>();
      porCategoria.set(categoria, [...(porCategoria.get(categoria) ?? []), resultado.ano]);
      porNome.set(mencao, porCategoria);
    }
  }

  return Array.from(porNome, ([nome, porCategoria]) => {
    const linhas = categorias
      .filter((c) => porCategoria.has(c.curto))
      .map((c) => ({ categoria: c.curto, anos: porCategoria.get(c.curto) ?? [] }));
    const anos = linhas.flatMap((l) => l.anos);

    return { nome, vezes: anos.length, primeiroAno: Math.min(...anos), linhas };
  }).sort((a, b) => b.vezes - a.vezes || a.primeiroAno - b.primeiroAno);
}

/** O apanhado de uma categoria, tirado dos resultados: temporadas, equipes, troféus e idas à East. */
function resumoDe(classes: Classe[]) {
  const linhas = resultadosNacionais.filter((r) => classes.includes(r.classe) && r.posicao !== null);
  const anosDe = (posicao: number) => linhas.filter((r) => r.posicao === posicao).map((r) => r.ano);

  return {
    temporadas: unicos(linhas.map((r) => r.ano)).length,
    equipes: unicos(linhas.map((r) => r.equipe)),
    titulos: anosDe(1),
    vices: anosDe(2),
    terceiros: anosDe(3),
    outrosTrofeus: linhas.filter((r) => ganhaTrofeu(r) && (r.posicao ?? 0) > 3).map((r) => r.ano),
    mencoes: mencoesPorNome(linhas).map((m) => `${m.nome} (${lista(m.linhas.flatMap((l) => l.anos))})`),
    east: resultadosEast.filter((r) => classes.includes(r.classe)).map((r) => r.ano),
  };
}

/** Uma coluna do quadro de conquistas: a colocação na plaquinha e quem chegou lá, por ano. */
function Coluna({
  titulo,
  tipo,
  itens,
  comColocacao = false,
}: {
  titulo: string;
  tipo: "titulo" | "podio" | "trofeu";
  itens: Resultado[];
  comColocacao?: boolean;
}) {
  return (
    <div>
      <h3 className={styles.quadroTitulo} data-tipo={tipo}>
        {titulo}
      </h3>
      <ul className={styles.quadroLista}>
        {itens.map((item) => (
          <li key={`${item.ano}-${item.equipe}`}>
            <Link href={`/historia/${item.ano}`}>{item.ano}</Link>
            <span>
              {item.equipe}, {item.classe}
              {comColocacao && <> ({item.posicao}º lugar)</>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Conquistas() {
  const naPosicao = (resultados: Resultado[], posicao: number) => resultados.filter((r) => r.posicao === posicao);
  const outrosTrofeus = resultadosNacionais.filter((r) => ganhaTrofeu(r) && (r.posicao ?? 0) > 3);
  const mencoes = mencoesPorNome(resultadosNacionais);
  const primeiroAno = Math.min(...resultadosNacionais.map((r) => r.ano));
  const ultimoAno = Math.max(...resultadosNacionais.map((r) => r.ano));

  return (
    <main>
      <section className={id.abertura}>
        <div className={id.miolo}>
          <h1 className={id.aberturaTitulo}>Conquistas</h1>
          <p className={id.aberturaTexto}>
            São {podiosNacionais.length} pódios na SAE Brasil AeroDesign, {titulosNacionais.length} deles títulos, e{" "}
            {podiosEast.length} pódios na SAE Aero Design East, nos Estados Unidos.
          </p>
          <nav aria-label="Seções desta página" className={id.indice}>
            <a href="#brasil">SAE Brasil</a>
            <a href="#categorias">Por categoria</a>
            <a href="#east">East</a>
            <a href="#resultados">Resultados completos</a>
          </nav>
        </div>
      </section>

      <section id="brasil" className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>SAE Brasil AeroDesign</h2>
        <div className={id.regua} />
        <p className={id.secaoTexto}>A competição brasileira, que o ITA disputa desde {primeiroAno}.</p>

        <div className={styles.quadro}>
          <Coluna titulo="1º lugar" tipo="titulo" itens={naPosicao(podiosNacionais, 1)} />
          <Coluna titulo="2º lugar" tipo="podio" itens={naPosicao(podiosNacionais, 2)} />
          <div className={styles.pilha}>
            <Coluna titulo="3º lugar" tipo="podio" itens={naPosicao(podiosNacionais, 3)} />
            {outrosTrofeus.length > 0 && (
              <Coluna titulo="4º e 5º lugar" tipo="trofeu" itens={outrosTrofeus} comColocacao />
            )}
          </div>

          <div>
            <h3 className={styles.quadroTitulo} data-tipo="trofeu">
              Menções honrosas
            </h3>
            <table className={styles.mencoes}>
              <caption>Menções honrosas, por categoria e ano</caption>
              {mencoes.map((mencao) => (
                <tbody key={mencao.nome}>
                  <tr>
                    <th colSpan={2} scope="rowgroup">
                      {mencao.nome}
                    </th>
                  </tr>
                  {mencao.linhas.map((linha) => (
                    <tr key={linha.categoria}>
                      <td>{linha.categoria}</td>
                      <td>{lista(linha.anos)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      <section id="categorias" className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Por categoria</h2>
        <div className={id.regua} />
        <p className={id.secaoTexto}>A SAE Brasil AeroDesign tem três classes. O ITA já competiu em todas.</p>

        <div className={styles.categorias}>
          {categorias.map((categoria) => {
            const resumo = resumoDe(categoria.classes);
            const ficha = [
              { rotulo: "Temporadas", valor: String(resumo.temporadas) },
              { rotulo: "Equipes", valor: lista(resumo.equipes) },
              { rotulo: "Títulos", valor: lista(resumo.titulos) },
              { rotulo: "2º lugar", valor: lista(resumo.vices) },
              { rotulo: "3º lugar", valor: lista(resumo.terceiros) },
              { rotulo: "4º e 5º lugar", valor: lista(resumo.outrosTrofeus) },
              { rotulo: "Menções", valor: resumo.mencoes },
              { rotulo: "Idas à East", valor: lista(resumo.east) },
            ].filter((item) => item.valor.length > 0);

            return (
              <article key={categoria.nome} className={styles.categoria}>
                <h3 className={styles.categoriaNome}>{categoria.nome}</h3>
                <p className={styles.categoriaTexto}>{categoria.texto}</p>
                <dl className={styles.ficha}>
                  {ficha.map((item) => (
                    <div key={item.rotulo}>
                      <dt>{item.rotulo}</dt>
                      <dd>
                        {typeof item.valor === "string"
                          ? item.valor
                          : item.valor.map((linha) => <span key={linha}>{linha}</span>)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section id="east" className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>SAE Aero Design East</h2>
        <div className={id.regua} />

        <div className={id.duasColunas}>
          <div>
            <p className={id.secaoTexto}>{east.texto}</p>
            <p className={id.secaoTexto}>
              {east.vaga} O ITA esteve lá {resultadosEast.length} vezes e subiu ao pódio em {podiosEast.length}.{" "}
              {east.proxima}
            </p>

            <div className={styles.quadroDaEast}>
              {[2, 3].map((posicao) => (
                <Coluna
                  key={posicao}
                  titulo={`${posicao}º lugar`}
                  tipo="podio"
                  itens={naPosicao(podiosEast, posicao)}
                />
              ))}
            </div>

            <figure className={`${id.figura} ${styles.fotoDaEast}`}>
              <div className={id.foto}>
                <Image
                  src={fotoEast2012}
                  alt="Equipe Leviatã no gramado, com a bandeira do Brasil e o avião erguido acima das cabeças"
                  sizes="(min-width: 900px) 500px, 100vw"
                  placeholder="blur"
                />
              </div>
              <figcaption>Leviatã na East de 2012, de onde voltou com o troféu de 3º lugar.</figcaption>
            </figure>
          </div>

          <div>
            <h3 className={styles.subtitulo}>Todas as participações</h3>
            <ListaPorAno resultados={resultadosEast} naEast />
          </div>
        </div>
      </section>

      <section id="resultados" className={`${id.miolo} ${id.secao}`}>
        <h2 className={id.secaoTitulo}>Resultados completos</h2>
        <div className={id.regua} />
        <p className={id.secaoTexto}>
          Todas as equipes do ITA na SAE Brasil AeroDesign, de {primeiroAno} a {ultimoAno}, com o número de cada
          uma na competição.
        </p>

        <ListaPorAno resultados={resultadosNacionais} duasColunas />
      </section>

      <section className={`${id.miolo} ${id.nota}`}>
        <h2>De onde vêm estas informações</h2>
        <p>
          As colocações e as menções foram conferidas nos arquivos oficiais da SAE Brasil, do comitê técnico da
          competição e da SAE International. Os bastidores de cada temporada estão na{" "}
          <Link href="/historia">história da equipe</Link>.
        </p>
      </section>
    </main>
  );
}
