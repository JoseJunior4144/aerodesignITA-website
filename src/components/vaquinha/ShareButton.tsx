"use client";

import { useEffect, useRef, useState } from "react";
import { copiarTexto } from "./copiar";

type Props = {
  titulo: string;
  /** Frase que acompanha o link. */
  texto: string;
  /** Caminho da página a compartilhar, a partir da raiz do site. */
  caminho: string;
  className?: string;
};

export default function ShareButton({ titulo, texto, caminho, className }: Props) {
  const [copiado, setCopiado] = useState(false);
  const relogio = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(relogio.current), []);

  async function aoClicar() {
    const url = window.location.origin + caminho;

    // No celular abre o menu de compartilhar do próprio aparelho.
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: titulo, text: texto, url });
        return;
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === "AbortError") return; // a pessoa fechou o menu
      }
    }

    // Sem esse menu (computador, alguns navegadores embutidos), copia o link.
    if (await copiarTexto(`${texto} ${url}`)) {
      setCopiado(true);
      clearTimeout(relogio.current);
      relogio.current = setTimeout(() => setCopiado(false), 2500);
    }
  }

  return (
    <button type="button" className={className} onClick={aoClicar}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="18" cy="5" r="2.6" />
          <circle cx="6" cy="12" r="2.6" />
          <circle cx="18" cy="19" r="2.6" />
          <path d="M8.3 10.7l7.4-4.3M8.3 13.3l7.4 4.3" />
        </g>
      </svg>
      <span aria-live="polite">{copiado ? "Link copiado" : "Compartilhar"}</span>
    </button>
  );
}
