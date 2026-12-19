import Link from "next/link";
import { ganhaTrofeu, vagaDaEast, type Classe, type ResultadoEast } from "@/data/resultados";
import styles from "./index.module.css";

// As linhas de resultado que aparecem na tabela completa (/conquistas) e na página de cada ano
// (/historia/[ano]): equipe, classe, número, menções e a colocação.

export const NOME_DA_CLASSE: Record<Classe, string> = {
  Regular: "classe Regular",
  Aberta: "classe Aberta",
  Advanced: "classe Advanced",
  Micro: "classe Micro",
  Acesso: "torneio de acesso",
};

const emLista = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

/** "a, b e c" */
export const lista = (itens: (string | number)[]) => emLista.format(itens.map(String));

/** Uma linha de resultado. Na East, mostra também o resultado no Brasil no ano anterior, de onde veio a vaga. */
function LinhaDeResultado({ resultado, naEast }: { resultado: ResultadoEast; naEast: boolean }) {
  const posicao = resultado.posicao;
  const vaga = naEast ? vagaDaEast(resultado) : undefined;

  // O título vai na placa amarela; o resto do pódio, na azul; o troféu de 4º e 5º da Regular,
  // na placa de contorno. Na East só o pódio é destacado.
  let destaque: "titulo" | "podio" | "trofeu" | undefined;
  if (posicao !== null && resultado.classe !== "Acesso") {
    if (posicao === 1) destaque = "titulo";
    else if (posicao <= 3) destaque = "podio";
    else if (!naEast && ganhaTrofeu(resultado)) destaque = "trofeu";
  }

  return (
    <li className={styles.linha}>
      <div className={styles.equipe}>
        <strong>{resultado.equipe}</strong>
        <span>
          {NOME_DA_CLASSE[resultado.classe]} · nº {resultado.numero}
        </span>
        {vaga && (
          <span>
            no Brasil em {vaga.ano}: {vaga.posicao}º lugar
            {resultado.nomeNoBrasil && <>, como {resultado.nomeNoBrasil}</>}
            {resultado.notaDaVaga && <> ({resultado.notaDaVaga})</>}
          </span>
        )}
        {resultado.mencoes && <span className={styles.mencoes}>{lista(resultado.mencoes)}</span>}
      </div>
      {posicao === null ? (
        <p className={styles.posicao}>não competiu</p>
      ) : (
        <p className={styles.posicao} data-destaque={destaque}>
          {posicao}º lugar
        </p>
      )}
    </li>
  );
}

/** As equipes de uma competição em um ano, da melhor colocação para a pior. */
export function LinhasDeResultado({ resultados, naEast = false }: { resultados: ResultadoEast[]; naEast?: boolean }) {
  return (
    <ul className={styles.linhas}>
      {[...resultados]
        .sort((a, b) => (a.posicao ?? 999) - (b.posicao ?? 999))
        .map((r) => (
          <LinhaDeResultado key={`${r.equipe}-${r.classe}`} resultado={r} naEast={naEast} />
        ))}
    </ul>
  );
}

/** A lista completa de uma competição, agrupada por ano. Cada ano leva à página dele. */
export function ListaPorAno({
  resultados,
  naEast = false,
  duasColunas = false,
}: {
  resultados: ResultadoEast[];
  naEast?: boolean;
  duasColunas?: boolean;
}) {
  const anos = Array.from(new Set(resultados.map((r) => r.ano))).sort((a, b) => a - b);

  return (
    <ol className={styles.anos} data-colunas={duasColunas ? "duas" : undefined}>
      {anos.map((ano) => (
        <li key={ano} className={styles.ano}>
          <p className={styles.anoNumero}>
            <Link href={`/historia/${ano}`} aria-label={`Ver o ano de ${ano}`}>
              {ano}
            </Link>
          </p>
          <LinhasDeResultado resultados={resultados.filter((r) => r.ano === ano)} naEast={naEast} />
        </li>
      ))}
    </ol>
  );
}
