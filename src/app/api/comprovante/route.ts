import { NextResponse } from "next/server";
import { TAMANHO_MAXIMO } from "@/lib/comprovante";
import { guardaComprovante } from "@/lib/comprovanteNoNotion";

// Recebe o formulário de /vaquinha/comprovante: o arquivo do comprovante, a turma e, se a pessoa
// quiser, o nome para o mural. Confere o arquivo e guarda tudo na tabela do Notion da equipe.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Motivo = "desligado" | "origem" | "formulario" | "arquivo" | "tamanho" | "tipo" | "falha";

const responde = (corpo: { ok: true } | { ok: false; motivo: Motivo }, status = 200) =>
  NextResponse.json(corpo, { status });

/** O tipo do arquivo pelo começo do conteúdo, e não pelo nome: só foto e PDF entram. */
function formatoDoArquivo(b: Uint8Array): { tipo: string; extensao: string } | undefined {
  const comeca = (...bytes: number[]) => bytes.every((valor, i) => b[i] === valor);
  if (comeca(0xff, 0xd8, 0xff)) return { tipo: "image/jpeg", extensao: "jpg" };
  if (comeca(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { tipo: "image/png", extensao: "png" };
  if (comeca(0x25, 0x50, 0x44, 0x46, 0x2d)) return { tipo: "application/pdf", extensao: "pdf" };
  const webp = comeca(0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
  if (webp) return { tipo: "image/webp", extensao: "webp" };
  return undefined;
}

/** Texto de campo: sem caractere de controle, sem espaço sobrando e com tamanho limitado. */
const limpa = (valor: FormDataEntryValue | null, maximo: number) =>
  (typeof valor === "string" ? valor : "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maximo);

export async function POST(pedido: Request) {
  const token = process.env.NOTION_TOKEN_COMPROVANTES;
  if (!token) return responde({ ok: false, motivo: "desligado" }, 503);

  // Só aceita o formulário da própria página.
  const origem = pedido.headers.get("origin");
  const host = pedido.headers.get("host");
  if (origem && host) {
    let hostDaOrigem = "";
    try {
      hostDaOrigem = new URL(origem).host;
    } catch {}
    if (hostDaOrigem !== host) return responde({ ok: false, motivo: "origem" }, 403);
  }

  let dados: FormData;
  try {
    dados = await pedido.formData();
  } catch {
    return responde({ ok: false, motivo: "formulario" }, 400);
  }

  // Campo-isca: gente não vê e não preenche; robô preenche. Para o robô, finge que deu certo.
  if (limpa(dados.get("site"), 200) !== "") return responde({ ok: true });

  const arquivo = dados.get("comprovante");
  if (!(arquivo instanceof File) || arquivo.size === 0) return responde({ ok: false, motivo: "arquivo" }, 400);
  if (arquivo.size > TAMANHO_MAXIMO) return responde({ ok: false, motivo: "tamanho" }, 413);

  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  const formato = formatoDoArquivo(bytes);
  if (!formato) return responde({ ok: false, motivo: "tipo" }, 415);

  // O nome do arquivo é feito aqui, com a data e a hora: o nome que veio do aparelho não é usado.
  const quando = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);

  try {
    await guardaComprovante(token, {
      bytes,
      tipo: formato.tipo,
      arquivo: `comprovante-${quando}.${formato.extensao}`,
      turma: limpa(dados.get("turma"), 12).toUpperCase(),
      nome: limpa(dados.get("nome"), 80),
    });
  } catch (erro) {
    console.error("Comprovante: não foi possível guardar no Notion.", erro);
    return responde({ ok: false, motivo: "falha" }, 502);
  }

  return responde({ ok: true });
}
