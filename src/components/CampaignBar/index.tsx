import Link from "next/link";
import styles from "./index.module.css";

// Faixa no topo das páginas do site que leva à campanha. Tirar daqui quando a campanha acabar.
export default function CampaignBar() {
  return (
    <Link href="/vaquinha" className={styles.faixa}>
      <span className={styles.selo}>Rumo ao mundial</span>
      <span className={styles.texto}>
        Fomos classificados para o mundial. Ajude a equipe a embarcar
      </span>
      <span className={styles.seta} aria-hidden="true">→</span>
    </Link>
  );
}
