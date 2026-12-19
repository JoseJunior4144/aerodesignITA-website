import Link from "next/link";
import styles from "./index.module.css";

// Faixa no topo das páginas do site que leva à campanha. Tirar daqui quando a campanha acabar.
export default function CampaignBar() {
  return (
    <Link href="/vaquinha" className={styles.faixa}>
      <span className={styles.selo}>Rumo ao mundial</span>
      <span className={styles.texto}>
        Fomos classificados para o mundial. Ajude a equipe a{" "}
        {/* A última palavra e a seta ficam juntas, para a seta não cair sozinha na linha de baixo. */}
        <span className={styles.fim}>
          embarcar
          <span className={styles.seta} aria-hidden="true">
            →
          </span>
        </span>
      </span>
    </Link>
  );
}
