import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import BankPicker from "@/components/vaquinha/BankPicker";
import CopyButton from "@/components/vaquinha/CopyButton";
import ShareButton from "@/components/vaquinha/ShareButton";
import { bancos } from "@/data/bancos";
import { GRUPOS_DO_MURAL, campanha } from "@/data/vaquinha";
import { carregaVaquinha } from "@/data/vaquinhaDoNotion";
import { CAMINHO_DO_ENVIO, envioLigado } from "@/lib/comprovante";
import { arimo, oswald } from "@/fonts";
import { pixCopiaECola } from "@/lib/pix";
import { enderecoDoSite } from "@/lib/site";
import logoItaex from "../../../public/patrocinio/itaex.png";
import fotoEquipe from "../../../public/vaquinha/equipe-2026.jpg";
import logoAzul from "../../../public/vaquinha/logo-aeroazul.png";
import logoBranco from "../../../public/vaquinha/logo-aerobranco.png";
import fotoVoo from "../../../public/vaquinha/voo-2026.jpg";
import styles from "./page.module.css";

const CAMINHO = "/vaquinha";
const INSTAGRAM = "https://www.instagram.com/ita_aerodesign/";
const TITULO = "Rumo ao mundial | AeroDesign ITA";
const DESCRICAO =
  "Fomos classificados para o mundial. Ajude a AeroDesign ITA a chegar à SAE AeroDesign East 2027, na Flórida. Doe por Pix, de qualquer valor.";
const FRASE_DE_COMPARTILHAR =
  "A AeroDesign ITA foi classificada para o mundial, a SAE AeroDesign East 2027, na Flórida. Ajude a equipe a embarcar:";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: CAMINHO },
  openGraph: {
    title: "Rumo ao mundial: ajude a AeroDesign ITA a embarcar",
    description: DESCRICAO,
    url: CAMINHO,
    siteName: "AeroDesign ITA",
    locale: "pt_BR",
    type: "website",
  },
};

const emReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const emDolares = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const emPorcento = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });

/** "2026-12-19" vira "19/12/2026", sem passar por fuso horário. */
function dataPorExtenso(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function IconeAviao({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} aria-hidden="true" focusable="false">
      <path
        transform="rotate(90 12 12)"
        fill="currentColor"
        d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
      />
    </svg>
  );
}

export default async function Vaquinha() {
  const { meta, proximaAtualizacao, pix } = campanha;
  // Total, mural e ranking: do Notion, se configurado, ou de src/data/vaquinha.ts (src/data/vaquinhaDoNotion.ts).
  const { arrecadado, atualizadoEm, mural, anonimos, ranking } = await carregaVaquinha();

  const codigoPix = pixCopiaECola(pix);
  const qrCode = await QRCode.toString(codigoPix, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#2D328F", light: "#FFFFFF" },
  });

  // Progresso: a barra é a rota SJK → LAL e o avião marca onde a arrecadação está.
  const fracao = Math.min(Math.max(arrecadado / meta, 0), 1);
  const posicao = `${(fracao * 100).toFixed(2)}%`;

  // O caminho para enviar o comprovante só aparece quando o envio está ligado (src/lib/comprovante.ts).
  const envio = envioLigado();

  // Ranking das turmas: da que mais doou para a que menos doou.
  const turmas = [...ranking.turmas].sort((a, b) => b.valor - a.valor);

  const linkWhatsApp =`https://wa.me/?text=${encodeURIComponent(`${FRASE_DE_COMPARTILHAR} ${enderecoDoSite}${CAMINHO}`)}`;

  return (
    <div className={`${arimo.variable} ${oswald.variable} ${styles.pagina}`}>
      <div className={styles.filete} />

      <header className={`${styles.miolo} ${styles.topo}`}>
        <Link href="/" aria-label="AeroDesign ITA, página inicial">
          <Image src={logoAzul} alt="AeroDesign ITA" className={styles.topoLogo} priority />
        </Link>
        <Link href="/" className={styles.topoLink}>
          Conheça a equipe
        </Link>
      </header>

      {/* Atalhos presos no topo: no celular a página passa de oito telas, e cada parte fica a um toque. */}
      <nav className={styles.atalhos} aria-label="Partes da página">
        <div className={`${styles.miolo} ${styles.atalhosLista}`}>
          <a href="#doar">Doar</a>
          <a href="#turmas">Ranking</a>
          <a href="#apoiou">Apoiadores</a>
          <a href="#viagem">A viagem</a>
        </div>
      </nav>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroDiagonal} aria-hidden="true" />
          <div className={styles.miolo}>
            <div className={styles.heroGrade}>
              <div>
                <p className={styles.selo}>Rumo ao mundial · EUA 2027</p>
                <h1 className={styles.heroTitulo}>
                  O embarque <span>depende de você.</span>
                </h1>
                <p className={styles.heroTexto}>
                  Fomos classificados para o mundial. Em março de 2027, vamos levar nosso avião para a SAE AeroDesign
                  East, em Lakeland, na Flórida.
                </p>
                <div className={styles.acoes}>
                  <a href="#doar" className={`${styles.botao} ${styles.botaoAmarelo}`}>
                    Quero doar
                  </a>
                  <ShareButton
                    titulo={TITULO}
                    texto={FRASE_DE_COMPARTILHAR}
                    caminho={CAMINHO}
                    className={`${styles.botao} ${styles.botaoContornoClaro}`}
                  />
                </div>
              </div>

              {/* Cartão de embarque com o progresso da arrecadação */}
              <div className={styles.bilhete}>
                <div className={styles.bilhetePrincipal}>
                  <div className={styles.progressoTopo}>
                    <p className={styles.rotulo} id="rotulo-progresso">
                      Nosso progresso
                    </p>
                    {fracao >= 0.01 && <p className={styles.porcento}>{emPorcento.format(fracao)}</p>}
                  </div>
                  <p className={styles.bilheteValor}>{emReais.format(arrecadado)}</p>
                  <p className={styles.bilheteMeta}>
                    arrecadados de <strong>{emReais.format(meta)}</strong>
                  </p>

                  <div className={styles.rota}>
                    <div
                      className={styles.barra}
                      role="progressbar"
                      aria-labelledby="rotulo-progresso"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(fracao * 100)}
                      aria-valuetext={`${emReais.format(arrecadado)} de ${emReais.format(meta)}`}
                    >
                      <div className={styles.barraCheia} style={{ width: posicao }} />
                      <span className={styles.barraAviao} style={{ left: `clamp(20px, ${posicao}, calc(100% - 20px))` }}>
                        <IconeAviao tamanho={20} />
                      </span>
                    </div>
                    <div className={styles.rotaPontas} aria-hidden="true">
                      <p>
                        <strong>SJK</strong>
                        São José dos Campos
                      </p>
                      <p>
                        <strong>LAL</strong>
                        Lakeland, Flórida
                      </p>
                    </div>
                  </div>

                  {atualizadoEm && <p className={styles.parcial}>Atualizado em {dataPorExtenso(atualizadoEm)}</p>}
                  {proximaAtualizacao && (
                    <p className={styles.proxima}>Próxima atualização em {dataPorExtenso(proximaAtualizacao)}.</p>
                  )}
                </div>

                <div className={styles.picote} aria-hidden="true" />

                <div className={styles.canhoto}>
                  <span className={styles.canhotoIcone}>
                    <IconeAviao />
                  </span>
                  <p className={styles.canhotoTexto}>
                    <strong>SAE Aero Design East 2027</strong>
                    <span>Mundial · classe Regular</span>
                    <span>05–07 mar 2027</span>
                  </p>
                  <div className={styles.codigoDeBarras} aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className={`${styles.foto} ${styles.heroFoto}`}>
              <Image
                src={fotoEquipe}
                alt="Equipe AeroDesign ITA na pista da SAE Brasil AeroDesign 2026, com o avião erguido e a bandeira da equipe"
                sizes="(min-width: 1120px) 1066px, 100vw"
                placeholder="blur"
                priority
              />
            </div>
          </div>
        </section>

        <section id="doar" className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>Doe por Pix</h2>
          <div className={styles.regua} />
          <p className={styles.secaoTexto}>
            Toda contribuição, de qualquer valor, nos deixa mais perto do mundial.
          </p>
          <p className={styles.secaoTexto}>
            Na mensagem do Pix, escreva <strong>AERODESIGN</strong> e, se você é ex-aluno do ITA, a sua turma:{" "}
            <strong>AERODESIGN&nbsp;T29</strong>. É por essa mensagem que a ITAEx separa a doação para a equipe, e a
            turma conta no <a href="#turmas">ranking</a>. O código Pix já leva AERODESIGN; a turma você acrescenta.
          </p>

          <div className={styles.pixGrade}>
            <div className={styles.pixColuna}>
              <div className={styles.cartao}>
                <p className={styles.rotulo}>Pelo app do seu banco</p>
                <p className={styles.cartaoTexto}>
                  Toque no seu banco: a gente copia o código Pix e, no celular, já abre o app. Lá é só colar em Pix
                  Copia e Cola.
                </p>
                <BankPicker codigo={codigoPix} bancos={bancos} />
              </div>

              <div className={styles.cartao}>
                <p className={styles.rotulo}>Pela chave Pix (e-mail)</p>
                <p className={styles.chave}>
                  aerodesignita@
                  <wbr />
                  itaex.org.br
                </p>
                <CopyButton
                  texto={pix.chave}
                  rotulo="Copiar chave Pix"
                  rotuloCopiado="Chave copiada"
                  className={`${styles.botao} ${styles.botaoAzul} ${styles.botaoLargo}`}
                />
                <p className={styles.cartaoDica}>
                  No app do banco, abra o Pix, escolha pagar com chave, cole e escreva AERODESIGN e a sua turma na
                  mensagem.
                </p>
              </div>

              {/* No celular o QR fica recolhido: serve para quem tira print e lê pela galeria do banco. */}
              <details className={`${styles.cartao} ${styles.qrRecolhido}`}>
                <summary className={styles.rotulo}>Mostrar QR Code</summary>
                <div
                  className={styles.qrCodigo}
                  role="img"
                  aria-label="QR Code do Pix da campanha"
                  dangerouslySetInnerHTML={{ __html: qrCode }}
                />
              </details>
            </div>

            <div className={`${styles.cartao} ${styles.qr}`}>
              <p className={styles.rotulo}>Pelo QR Code</p>
              <div
                className={styles.qrCodigo}
                role="img"
                aria-label="QR Code do Pix da campanha"
                dangerouslySetInnerHTML={{ __html: qrCode }}
              />
              <p className={styles.qrLegenda}>
                Aponte a câmera do app do seu banco, ou copie o código e cole em Pix Copia e Cola.
              </p>
              <CopyButton
                texto={codigoPix}
                rotulo="Copiar código Pix"
                rotuloCopiado="Código copiado"
                className={`${styles.botao} ${styles.botaoContorno} ${styles.botaoLargo}`}
              />
            </div>
          </div>

          <div className={styles.nota}>
            <Image src={logoItaex} alt="ITAEx" className={styles.notaLogo} />
            <p>
              O Pix cai na conta da ITAEx, a associação de ex-alunos do ITA que administra os recursos da equipe. Se o
              nome dela aparecer na confirmação do pagamento, está certo.
            </p>
          </div>

          {/* O Pix cai na conta da ITAEx, e a equipe não recebe a lista de quem doou. Quem quer
              contar para a turma ou aparecer no mural envia o comprovante pela página de envio. */}
          {envio && (
            <div className={`${styles.cartao} ${styles.identificar}`}>
              <div>
                <p className={styles.rotulo}>Já doou?</p>
                <p className={styles.cartaoTexto}>
                  Envie o comprovante com a sua turma. A doação entra no <a href="#turmas">ranking das turmas</a> e,
                  se você quiser, seu nome vai para o <a href="#apoiou">mural de quem já apoiou</a>.
                </p>
              </div>
              <Link href={CAMINHO_DO_ENVIO} className={`${styles.botao} ${styles.botaoContorno} ${styles.botaoLargo}`}>
                Enviar comprovante
              </Link>
            </div>
          )}
        </section>

        {/* Ranking das turmas do ITA: quem doa manda o comprovante com a turma, a equipe confere e
            soma. As linhas ficam em src/data/vaquinha.ts. */}
        <section id="turmas" className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>Ranking das turmas</h2>
          <div className={styles.regua} />
          <p className={styles.secaoTexto}>
            A turma do ITA que mais doar <strong>batiza o avião</strong>.
          </p>
          <p className={styles.secaoTexto}>
            Para a sua doação contar, escreva a turma na mensagem do Pix: <strong>AERODESIGN&nbsp;T29</strong>.
            {envio && (
              <>
                {" "}
                Se esqueceu, <Link href={CAMINHO_DO_ENVIO}>envie o comprovante</Link> com a turma.
              </>
            )}{" "}
            A equipe confere cada doação antes de somar.
          </p>

          {/* O ranking é um painel de partidas: a turma que lidera leva o avião, e a barra de cada
              linha mostra quanto falta para alcançar a primeira. */}
          <div className={styles.painel}>
            <div className={styles.painelTopo}>
              <p className={styles.painelRotulo}>Painel das turmas</p>
              {ranking.atualizadoEm && (
                <p className={styles.painelData}>Atualizado em {dataPorExtenso(ranking.atualizadoEm)}</p>
              )}
            </div>
            <ol className={styles.painelLista}>
              {turmas.map((linha, i) => (
                <li key={linha.turma} className={i === 0 ? styles.painelLider : undefined}>
                  <span className={styles.painelPosicao}>{i + 1}º</span>
                  <span className={styles.painelTurma}>{linha.turma}</span>
                  <span className={styles.painelValor}>{emReais.format(linha.valor)}</span>
                  <span className={styles.painelInfo}>
                    {i === 0 && (
                      <span className={styles.painelSelo}>
                        <IconeAviao tamanho={14} />
                        Na liderança
                      </span>
                    )}
                    {linha.doadores !== undefined && (
                      <span>
                        {linha.doadores} {linha.doadores === 1 ? "doador" : "doadores"}
                      </span>
                    )}
                  </span>
                  <span className={styles.painelBarra} aria-hidden="true">
                    <span style={{ width: `${Math.max(4, (linha.valor / turmas[0].valor) * 100)}%` }} />
                  </span>
                </li>
              ))}
              <li className={styles.painelConvite}>
                <span className={styles.painelPosicao}>{turmas.length + 1}º</span>
                <span className={styles.painelTurma}>Sua turma</span>
                <span className={styles.painelInfo}>
                  <span>
                    Doe pelo Pix com <strong>AERODESIGN</strong> e a sua turma na mensagem.
                  </span>
                </span>
              </li>
            </ol>
          </div>
        </section>

        {/* O mural de quem já apoiou: instituições, ex-alunos e doadores que mandaram o comprovante.
            As linhas vêm do Notion ou de src/data/vaquinha.ts (src/data/vaquinhaDoNotion.ts). */}
        <section id="apoiou" className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>Quem já apoiou</h2>
          <div className={styles.regua} />

          {GRUPOS_DO_MURAL.filter((grupo) => mural.some((apoio) => apoio.grupo === grupo)).map((grupo) => (
            <div key={grupo} className={styles.muralGrupo}>
              <p className={styles.rotulo}>{grupo}</p>
              <ul className={styles.mural}>
                {mural
                  .filter((apoio) => apoio.grupo === grupo)
                  .map((apoio, i) => (
                    <li key={`${apoio.nome}-${i}`}>
                      <span className={styles.muralNome}>
                        {apoio.nome}
                        {apoio.turma && <span className={styles.turma}>{apoio.turma}</span>}
                      </span>
                      {apoio.detalhe && <span className={styles.muralDetalhe}>{apoio.detalhe}</span>}
                      {apoio.valor !== undefined && (
                        <span className={styles.muralValor}>
                          {(apoio.moeda === "USD" ? emDolares : emReais).format(apoio.valor)}
                        </span>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}

          {anonimos && (
            <div className={styles.muralGrupo}>
              <ul className={styles.mural}>
                <li>
                  <span className={styles.muralNome}>Doadores anônimos</span>
                  {anonimos.quantos !== undefined && (
                    <span className={styles.muralDetalhe}>
                      {anonimos.quantos} {anonimos.quantos === 1 ? "pessoa" : "pessoas"}
                    </span>
                  )}
                  {anonimos.valor !== undefined && (
                    <span className={styles.muralValor}>{emReais.format(anonimos.valor)}</span>
                  )}
                </li>
              </ul>
            </div>
          )}

          {envio && (
            <p className={styles.muralConvite}>
              Doou e quer aparecer aqui? <Link href={CAMINHO_DO_ENVIO}>Envie o comprovante</Link>.
            </p>
          )}
        </section>

        <section id="viagem" className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>Quem embarca</h2>
          <div className={styles.regua} />

          <div className={styles.embarcaGrade}>
            <div>
              <div className={styles.colocacao}>
                <p className={styles.colocacaoNumero}>2º</p>
                <p className={styles.colocacaoTexto}>
                  <strong>Lugar nacional</strong>
                  <span>SAE Brasil AeroDesign 2026 · classe Regular</span>
                </p>
              </div>
              <p className={styles.secaoTexto}>
                Só os dois melhores do Brasil na classe Regular vão ao mundial nos EUA. Nós somos um deles.
              </p>
              <p className={styles.secaoTexto}>
                A AeroDesign ITA é uma iniciativa dos alunos de graduação do Instituto Tecnológico de Aeronáutica que
                desenvolve aeronaves para competições universitárias de engenharia.
              </p>
            </div>

            <figure className={styles.figura}>
              <div className={styles.foto}>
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

        <section className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>A rota até o mundial</h2>
          <div className={styles.regua} />

          <ol className={styles.marcos}>
            <li className={styles.marco}>
              <span className={styles.marcoNo}>
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
                  <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className={styles.rotulo}>30 out a 1º nov 2026</p>
                <p className={styles.marcoTitulo}>SAE Brasil AeroDesign</p>
                <p>Em São José dos Campos, garantimos a vaga no mundial.</p>
              </div>
            </li>
            <li className={styles.marco} data-estado="agora">
              <span className={styles.marcoNo}>
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  />
                </svg>
              </span>
              <div>
                <p className={styles.rotulo}>Agora</p>
                <p className={styles.marcoTitulo}>Arrecadação da viagem</p>
                <p>As passagens, a hospedagem e o transporte do avião dependem desta campanha.</p>
              </div>
            </li>
            <li className={styles.marco}>
              <span className={styles.marcoNo}>
                <IconeAviao tamanho={26} />
              </span>
              <div>
                <p className={styles.rotulo}>5 a 7 mar 2027</p>
                <p className={styles.marcoTitulo}>SAE Aero Design East</p>
                <p>Em Lakeland, na Flórida: o mundial, com equipes de universidades de vários países.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className={`${styles.miolo} ${styles.secao}`}>
          <h2 className={styles.secaoTitulo}>O custo da viagem</h2>
          <div className={styles.regua} />
          <p className={styles.secaoTexto}>
            Para essa viagem acontecer, precisamos de ajuda com passagens, hospedagem e o transporte do avião.
          </p>

          <ul className={styles.destinos}>
            <li>
              <span className={styles.destinoIcone}>
                <IconeAviao tamanho={24} />
              </span>
              Passagens
            </li>
            <li>
              <span className={styles.destinoIcone}>
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d="M3 5h2v8h7V8h6a3 3 0 0 1 3 3v8h-2v-3H5v3H3V5zm5 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
                </svg>
              </span>
              Hospedagem
            </li>
            <li>
              <span className={styles.destinoIcone}>
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2zm0 2.3L6.5 7 12 9.7 17.5 7 12 4.3zM5 8.7v7.6l6 3v-7.6l-6-3zm14 0l-6 3v7.6l6-3V8.7z"
                  />
                </svg>
              </span>
              Transporte do avião
            </li>
          </ul>

          <div className={styles.avisos}>
            <div className={styles.cartao}>
              <p className={styles.rotulo}>Acompanhe</p>
              <p className={styles.cartaoTexto}>
                O valor arrecadado é atualizado nesta página e nos stories do{" "}
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                  @ita_aerodesign
                </a>
                .
              </p>
            </div>
            <div className={styles.cartao}>
              <p className={styles.rotulo}>Sua empresa quer apoiar?</p>
              <p className={styles.cartaoTexto}>
                Temos cotas de patrocínio para empresas. Fale com a gente pelo{" "}
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.fecho}>
        <div className={styles.miolo}>
          <h2 className={styles.fechoTitulo}>
            Compartilhar <span>também ajuda</span>
          </h2>
          <p className={styles.fechoTexto}>
            Se não puder doar agora, compartilhe esta página. Isso também ajuda muito a gente a chegar lá.
          </p>
          <div className={styles.acoes}>
            <ShareButton
              titulo={TITULO}
              texto={FRASE_DE_COMPARTILHAR}
              caminho={CAMINHO}
              className={`${styles.botao} ${styles.botaoAmarelo}`}
            />
            <a
              href={linkWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.botao} ${styles.botaoContornoClaro}`}
            >
              Enviar no WhatsApp
            </a>
          </div>
          <p className={styles.fechoObrigado}>Obrigado a todos que estão embarcando nessa com a gente.</p>

          <div className={styles.rodape}>
            <Link href="/" aria-label="AeroDesign ITA, página inicial">
              <Image src={logoBranco} alt="AeroDesign ITA" className={styles.rodapeLogo} />
            </Link>
            <p>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                @ita_aerodesign
              </a>
              <span aria-hidden="true"> · </span>
              <Link href="/">Conheça a equipe</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
