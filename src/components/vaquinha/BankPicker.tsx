"use client";

import { useEffect, useState } from "react";
import type { Banco } from "@/data/bancos";
import { copiarTexto, copiarTextoNaHora } from "./copiar";
import styles from "./BankPicker.module.css";

type Props = {
  /** Pix Copia e Cola da campanha. */
  codigo: string;
  bancos: Banco[];
};

type Aparelho = "android" | "iphone" | "computador";

type LinkDoApp = {
  url: string;
  /** `true`: abre o app direto. `false`: passa pela página do app na loja. */
  direto: boolean;
};

type Escolha = { banco: Banco | null; copiou: boolean };

function qualAparelho(): Aparelho {
  const agente = navigator.userAgent;
  if (/android/i.test(agente)) return "android";
  if (/iphone|ipad|ipod/i.test(agente) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "iphone";
  return "computador";
}

/** Para onde o toque no banco leva, conforme o aparelho. No computador não há app para abrir. */
function linkDoApp(banco: Banco, aparelho: Aparelho): LinkDoApp | null {
  if (aparelho === "computador") return null;
  const direto = banco.linkDireto?.[aparelho];
  if (direto) return { url: direto, direto: true };
  return {
    url:
      aparelho === "android"
        ? `https://play.google.com/store/apps/details?id=${banco.android}`
        : `https://apps.apple.com/br/app/id${banco.appStore}`,
    direto: false,
  };
}

export default function BankPicker({ codigo, bancos }: Props) {
  // Só dá para saber o aparelho no navegador; até lá a lista se comporta como no computador.
  const [aparelho, setAparelho] = useState<Aparelho>("computador");
  const [escolha, setEscolha] = useState<Escolha | null>(null);

  useEffect(() => setAparelho(qualAparelho()), []);

  /** No computador e em "Outro banco": copia e mostra o que fazer. */
  async function aoEscolher(banco: Banco | null) {
    setEscolha({ banco, copiou: await copiarTexto(codigo) });
  }

  /**
   * No celular o botão do banco é um link de verdade: o mesmo toque copia o código
   * e o navegador abre o app. A cópia precisa terminar antes de a página perder a vez.
   */
  function aoAbrirApp(banco: Banco) {
    if (copiarTextoNaHora(codigo)) {
      setEscolha({ banco, copiou: true });
      return;
    }
    // Segunda tentativa, sem segurar a saída para o app. O painel só diz "copiado" se der certo.
    void copiarTexto(codigo).then((copiou) => setEscolha({ banco, copiou }));
  }

  const nome = escolha?.banco?.nome;
  const linkDoEscolhido = escolha?.banco ? linkDoApp(escolha.banco, aparelho) : null;

  return (
    <div className={styles.bancos}>
      <ul className={styles.grade}>
        {bancos.map((banco) => {
          const marcado = escolha?.banco?.id === banco.id;
          const link = linkDoApp(banco, aparelho);
          return (
            <li key={banco.id}>
              {link ? (
                <a
                  href={link.url}
                  className={styles.banco}
                  aria-current={marcado ? "true" : undefined}
                  onClick={() => aoAbrirApp(banco)}
                >
                  {banco.nome}
                </a>
              ) : (
                <button type="button" className={styles.banco} aria-pressed={marcado} onClick={() => aoEscolher(banco)}>
                  {banco.nome}
                </button>
              )}
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className={styles.banco}
            aria-pressed={escolha !== null && escolha.banco === null}
            onClick={() => aoEscolher(null)}
          >
            Outro banco
          </button>
        </li>
      </ul>

      <div className={styles.painel} role="status" aria-live="polite">
        {escolha &&
          (escolha.copiou ? (
            <>
              <p className={styles.painelTitulo}>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                  <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Código Pix copiado
              </p>
              <ol className={styles.painelPassos}>
                <li>
                  {!nome
                    ? "Abra o app do seu banco."
                    : linkDoEscolhido && !linkDoEscolhido.direto
                      ? `Na página da loja, toque em Abrir para entrar no app do ${nome}.`
                      : `Abra o app do ${nome}.`}
                </li>
                <li>Entre na área Pix e escolha Pix Copia e Cola.</li>
                <li>Cole o código, digite o valor e confirme.</li>
              </ol>
              {linkDoEscolhido && (
                <a className={styles.abrir} href={linkDoEscolhido.url}>
                  Abrir o app do {nome}
                </a>
              )}
            </>
          ) : (
            <p className={styles.painelTitulo}>
              Não deu para copiar o código por aqui. Use a chave Pix ou o QR Code logo abaixo.
            </p>
          ))}
      </div>
    </div>
  );
}
