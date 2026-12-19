"use client";

import { useEffect, useRef, useState } from "react";
import { copiarTexto } from "./copiar";

type Props = {
  /** O que vai para a área de transferência. */
  texto: string;
  rotulo: string;
  rotuloCopiado: string;
  className?: string;
};

type Estado = "parado" | "copiado" | "falhou";

export default function CopyButton({ texto, rotulo, rotuloCopiado, className }: Props) {
  const [estado, setEstado] = useState<Estado>("parado");
  const relogio = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(relogio.current), []);

  async function aoClicar() {
    const copiou = await copiarTexto(texto);
    setEstado(copiou ? "copiado" : "falhou");
    clearTimeout(relogio.current);
    relogio.current = setTimeout(() => setEstado("parado"), 2500);
  }

  return (
    <button type="button" className={className} onClick={aoClicar} data-estado={estado}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        {estado === "copiado" ? (
          <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path
            d="M9 3h10a2 2 0 0 1 2 2v11h-2V5H9V3zM5 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm0 2v10h10V9H5z"
            fill="currentColor"
          />
        )}
      </svg>
      <span aria-live="polite">
        {estado === "copiado" ? rotuloCopiado : estado === "falhou" ? "Não copiou: selecione o texto" : rotulo}
      </span>
    </button>
  );
}
