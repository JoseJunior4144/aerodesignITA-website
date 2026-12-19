/** Copia um texto para a área de transferência. Devolve se deu certo. */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    // cai no método antigo abaixo
  }

  // Navegadores embutidos (Instagram, WhatsApp) às vezes bloqueiam a API nova.
  return copiarTextoNaHora(texto);
}

/**
 * Copia sem esperar nada: termina antes de a função devolver.
 * Serve para o toque que também é um link, porque o navegador sai da página logo em seguida.
 */
export function copiarTextoNaHora(texto: string): boolean {
  try {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, texto.length);
    const copiou = document.execCommand("copy");
    document.body.removeChild(area);
    return copiou;
  } catch {
    return false;
  }
}
