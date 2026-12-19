import styles from "./page.module.css";
import Image from "next/image";

// Os botões "Saiba mais" e "Patrocinadores" saíram em 18/12/2026: levavam a páginas
// ainda "Em construção". Voltam junto com as páginas Sobre e Patrocínio.
export default function Home() {
  return (
    <main className={styles.home}>
        <div className={styles.about}>
          <h1 className={styles.aboutTitle}>
            Explorando os céus com a AeroDesign ITA
            <p className={styles.aboutDescription}>
              Bem-vindos à Aero, uma equipe apaixonada de estudantes de engenharia prósperos em aeromodelismo.
              Nossa jornada é de inovação, trabalho em equipe e pura determinação.
              Voe conosco!
            </p>
          </h1>
          <div className={styles.aboutImageContainer}>
            <Image
              src="/east/east2.jpeg"
              alt="About Image"
              className={styles.aboutImage}
              fill
            />
          </div>
        </div>
        <div className={styles.sponsors}>
          <p className={styles.sponsorsTitle}> Quem apoia a nossa missão </p>
          <div className={styles.sponsorsLogoContainer}>
            <Image src="/logos/ita.png" alt="ita"  sizes="100vw" width={0} height={0}  className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/labfeng.jpg" alt="feng"  sizes="100vw" width={0} height={0}  className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/lababerto.jpg" alt="feng"  sizes="100vw" width={0} height={0}  className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/itaex.png" alt="itaex" sizes="100vw" width={0} height={0} className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/onshape.png" alt="onshape"   sizes="100vw" width={0} height={0}   className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/simscale.svg" alt="simscale"  sizes="100vw" width={0} height={0}  className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/tmotor.png" alt="tmotor"  sizes="100vw" width={0} height={0}  className={styles.sponsorsLogo}/>
            <Image src="/patrocinio/scorpion.png" alt="scorpion"  sizes="200vw" width={0} height={0}  className={styles.sponsorsLogo}/>
          </div>
        </div>
    </main>
  );
}
