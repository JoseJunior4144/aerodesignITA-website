"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { TAMANHO_MAXIMO } from "@/lib/comprovante";
import styles from "./EnvioDoComprovante.module.css";

type Props = {
  /** O envio está ligado no servidor? Sem a chave do Notion, o botão fica desligado. */
  ligado: boolean;
  /** Para onde a pessoa volta depois de enviar. */
  voltar: string;
  /** Classes do botão, vindas da página, para ele ficar igual aos outros da vaquinha. */
  classeDoBotao: string;
};

type Estado = "pronto" | "enviando" | "enviado";

const AVISOS: Record<string, string> = {
  arquivo: "Escolha o arquivo do comprovante.",
  tamanho: "O arquivo passou de 4 MB. Envie uma captura de tela ou um PDF menor.",
  tipo: "Envie uma foto, uma captura de tela ou um PDF.",
  desligado: "O envio ainda não está ligado.",
  falha: "Não foi possível enviar agora. Tente de novo em alguns minutos.",
};

/** Foto grande de celular é reduzida no próprio aparelho antes de subir. PDF e imagem pequena vão como estão. */
async function reduz(arquivo: File): Promise<File> {
  if (!arquivo.type.startsWith("image/") || arquivo.size < 1_200_000) return arquivo;
  try {
    const imagem = await createImageBitmap(arquivo);
    const fator = Math.min(1, 2000 / Math.max(imagem.width, imagem.height));
    const tela = document.createElement("canvas");
    tela.width = Math.round(imagem.width * fator);
    tela.height = Math.round(imagem.height * fator);
    tela.getContext("2d")?.drawImage(imagem, 0, 0, tela.width, tela.height);
    const menor = await new Promise<Blob | null>((pronto) => tela.toBlob(pronto, "image/jpeg", 0.85));
    return menor && menor.size < arquivo.size ? new File([menor], "comprovante.jpg", { type: "image/jpeg" }) : arquivo;
  } catch {
    return arquivo;
  }
}

/** O formulário de envio do comprovante: arquivo, turma e, para quem quiser, o nome no mural. */
export default function EnvioDoComprovante({ ligado, voltar, classeDoBotao }: Props) {
  const [estado, setEstado] = useState<Estado>("pronto");
  const [aviso, setAviso] = useState(ligado ? "" : AVISOS.desligado);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const escolhido = dados.get("comprovante");
    if (!(escolhido instanceof File) || escolhido.size === 0) {
      setAviso(AVISOS.arquivo);
      return;
    }

    setEstado("enviando");
    setAviso("");
    const arquivo = await reduz(escolhido);
    if (arquivo.size > TAMANHO_MAXIMO) {
      setEstado("pronto");
      setAviso(AVISOS.tamanho);
      return;
    }
    dados.set("comprovante", arquivo, arquivo.name);

    try {
      const resposta = await fetch("/api/comprovante", { method: "POST", body: dados });
      const corpo = (await resposta.json().catch(() => ({}))) as { ok?: boolean; motivo?: string };
      if (resposta.ok && corpo.ok) {
        setEstado("enviado");
        return;
      }
      setAviso(AVISOS[corpo.motivo ?? ""] ?? AVISOS.falha);
    } catch {
      setAviso(AVISOS.falha);
    }
    setEstado("pronto");
  }

  if (estado === "enviado") {
    return (
      <div className={styles.recebido} role="status">
        <p className={styles.recebidoTitulo}>Comprovante recebido</p>
        <p>A equipe confere cada comprovante antes de somar no ranking das turmas.</p>
        <Link href={voltar}>Voltar para a vaquinha</Link>
      </div>
    );
  }

  return (
    <form className={styles.formulario} onSubmit={aoEnviar} noValidate>
      <div className={styles.campo}>
        <label htmlFor="comprovante">Comprovante do Pix</label>
        <input id="comprovante" name="comprovante" type="file" accept="image/*,application/pdf" />
        <p className={styles.dica}>Foto, captura de tela ou PDF, até 4 MB.</p>
      </div>

      <div className={styles.campo}>
        <label htmlFor="turma">Turma do ITA</label>
        <input id="turma" name="turma" type="text" autoComplete="off" maxLength={12} placeholder="T98" />
        <p className={styles.dica}>Opcional. Se você estudou no ITA, a doação conta para a sua turma.</p>
      </div>

      <div className={styles.campo}>
        <label htmlFor="nome">Nome no mural</label>
        <input id="nome" name="nome" type="text" autoComplete="name" maxLength={80} />
        <p className={styles.dica}>Opcional. Em branco, você não aparece no mural.</p>
      </div>

      {/* Campo-isca para robô: fica fora da tela e ninguém preenche. */}
      <div className={styles.isca} aria-hidden="true">
        <label htmlFor="site">Site</label>
        <input id="site" name="site" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className={classeDoBotao} disabled={!ligado || estado === "enviando"}>
        {estado === "enviando" ? "Enviando..." : "Enviar comprovante"}
      </button>

      <p className={styles.aviso} role="alert">
        {aviso}
      </p>

      <p className={styles.dica}>O comprovante fica só com a equipe e serve para conferir a doação.</p>
    </form>
  );
}
