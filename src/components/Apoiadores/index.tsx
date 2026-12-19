import Image from "next/image";
import Link from "next/link";
import { GRUPOS } from "@/data/apoiadores";
import { carregaApoiadores } from "@/data/apoiadoresDoSite";
import { NO_AR } from "@/data/publicado";
import id from "@/styles/identidade.module.css";
import styles from "./index.module.css";

/**
 * Os logos de quem patrocina e apoia a equipe, soltos sobre o branco, como no site de 2024.
 * A lista vem de src/data/apoiadoresDoSite.ts. Com a página de patrocínio no ar
 * (src/data/publicado.ts), cada logo leva à linha daquele apoiador lá; enquanto ela não está,
 * o logo fica sem link.
 */
export default async function Apoiadores({ titulo }: { titulo?: string }) {
  const apoiadores = await carregaApoiadores();

  return (
    <div className={styles.apoio}>
      {titulo && <h2 className={styles.apoioTitulo}>{titulo}</h2>}

      {GRUPOS.map((grupo) => {
        // Só entra aqui quem tem logo: a faixa da home é de logos.
        const doGrupo = apoiadores.filter((apoiador) => apoiador.grupo === grupo && apoiador.logos.length > 0);
        if (doGrupo.length === 0) return null;

        return (
          <div key={grupo} className={styles.apoioGrupo}>
            <h3 className={id.rotulo}>{grupo}</h3>
            <ul className={styles.apoioLista}>
              {doGrupo.flatMap((apoiador) =>
                apoiador.logos.map((logo) => {
                  const imagem = (
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      sizes="260px"
                      className={styles.apoioLogo}
                      data-destaque={apoiador.principal ? "sim" : undefined}
                      data-comprido={logo.comprido ? "sim" : undefined}
                    />
                  );

                  return (
                    <li key={logo.alt}>
                      {NO_AR.patrocinio ? (
                        <Link
                          href={`/patrocinio#${apoiador.id}`}
                          aria-label={`${logo.alt}: ver na página de patrocínio`}
                        >
                          {imagem}
                        </Link>
                      ) : (
                        imagem
                      )}
                    </li>
                  );
                }),
              )}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
