import Image from "next/image";
import Link from "next/link";
import iconeFacebook from "../../../public/logos/facebook.png";
import iconeInstagram from "../../../public/logos/instagram.png";
import iconeYoutube from "../../../public/logos/youtube.png";
import logoBranco from "../../../public/vaquinha/logo-aerobranco.png";
import styles from "./index.module.css";

const EMAIL = "aerodesign.ita.br@gmail.com";
const MAPA = "https://www.google.com/maps/search/?api=1&query=Rua+H8A%2C+Campus+do+CTA%2C+S%C3%A3o+Jos%C3%A9+dos+Campos";

const redes = [
  { nome: "Instagram", href: "https://www.instagram.com/ita_aerodesign/", icone: iconeInstagram },
  { nome: "Facebook", href: "https://www.facebook.com/AeroDesignITA/", icone: iconeFacebook },
  { nome: "YouTube", href: "https://www.youtube.com/channel/UCm3-bYUmhmTEV3QufvYOdlA", icone: iconeYoutube },
];

// Rodapé como no site de 2024: logo, endereço e contato com as redes.
export default function Footer() {
  return (
    <footer className={styles.rodape}>
      <div className={styles.miolo}>
        <div className={styles.grade}>
          <Link href="/" aria-label="AeroDesign ITA, página inicial" className={styles.marca}>
            <Image src={logoBranco} alt="AeroDesign ITA" className={styles.logo} />
          </Link>

          <a href={MAPA} target="_blank" rel="noopener noreferrer" className={styles.endereco}>
            Rua H8A, Campus do CTA
            <br />
            São José dos Campos, SP, 12228-460
          </a>

          <div className={styles.contato}>
            <p className={styles.contatoTitulo}>Entre em contato</p>
            <a href={`mailto:${EMAIL}`} className={styles.email}>
              {EMAIL}
            </a>
            <ul className={styles.redes}>
              {redes.map((rede) => (
                <li key={rede.nome}>
                  <a href={rede.href} target="_blank" rel="noopener noreferrer" aria-label={rede.nome}>
                    <Image src={rede.icone} alt="" className={styles.icone} sizes="32px" />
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
