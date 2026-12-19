import Image from "next/image";
import Link from "next/link";
import logoBranco from "../../../public/vaquinha/logo-aerobranco.png";
import styles from "./index.module.css";

const EMAIL = "aerodesign.ita.br@gmail.com";
const MAPA = "https://www.google.com/maps/search/?api=1&query=Rua+H8A%2C+Campus+do+CTA%2C+S%C3%A3o+Jos%C3%A9+dos+Campos";

const redes = [
  { nome: "Instagram", href: "https://www.instagram.com/ita_aerodesign/" },
  { nome: "Facebook", href: "https://www.facebook.com/AeroDesignITA/" },
  { nome: "YouTube", href: "https://www.youtube.com/channel/UCm3-bYUmhmTEV3QufvYOdlA" },
];

export default function Footer() {
  return (
    <footer className={styles.rodape}>
      <div className={styles.miolo}>
        <div className={styles.grade}>
          <div>
            <Link href="/" aria-label="AeroDesign ITA, página inicial">
              <Image src={logoBranco} alt="AeroDesign ITA" className={styles.logo} />
            </Link>
            <p className={styles.sobre}>Equipe de AeroDesign do Instituto Tecnológico de Aeronáutica.</p>
          </div>

          <div>
            <p className={styles.rotulo}>Onde estamos</p>
            <p>
              <a href={MAPA} target="_blank" rel="noopener noreferrer">
                Rua H8A, Campus do CTA
                <br />
                São José dos Campos, SP · 12228-460
              </a>
            </p>
          </div>

          <div>
            <p className={styles.rotulo}>Contato</p>
            <p>
              <a href={`mailto:${EMAIL}`} className={styles.email}>
                {EMAIL}
              </a>
            </p>
            <ul className={styles.redes}>
              {redes.map((rede) => (
                <li key={rede.nome}>
                  <a href={rede.href} target="_blank" rel="noopener noreferrer">
                    {rede.nome}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className={styles.credito}>Desenvolvido por Gilvan Jr.</p>
      </div>
    </footer>
  );
}
