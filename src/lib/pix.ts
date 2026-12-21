// Monta o "Pix Copia e Cola" (BR Code estático) a partir de uma chave Pix.
// Formato: Manual de Padrões para Iniciação do Pix (Banco Central), que segue o EMV QRCPS-MPM.
// Cada campo é ID (2 dígitos) + tamanho (2 dígitos) + valor; o último é o CRC16 de tudo que vem antes.

export type DadosPix = {
  chave: string;
  /** Nome do recebedor, até 25 caracteres, sem acento. */
  nome: string;
  /** Cidade do recebedor, até 15 caracteres, sem acento. */
  cidade: string;
  /** Valor em reais. Sem valor, quem paga digita quanto quer. */
  valor?: number;
  /** Identificador da cobrança, até 25 letras ou números. "***" quando não há. */
  txid?: string;
  /** Mensagem que o app do banco mostra e envia junto com o Pix (campo 26-02, "infoAdicional"). */
  mensagem?: string;
};

const ASCII_IMPRIMIVEL = /^[\x20-\x7e]*$/;

function campo(id: string, valor: string): string {
  if (!ASCII_IMPRIMIVEL.test(valor)) {
    throw new Error(`Pix: o campo ${id} tem caractere fora do ASCII (acento?): "${valor}"`);
  }
  if (valor.length === 0 || valor.length > 99) {
    throw new Error(`Pix: o campo ${id} precisa ter de 1 a 99 caracteres`);
  }
  return id + String(valor.length).padStart(2, "0") + valor;
}

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), em 4 dígitos hexadecimais maiúsculos. */
export function crc16(texto: string): string {
  let crc = 0xffff;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function pixCopiaECola({ chave, nome, cidade, valor, txid = "***", mensagem }: DadosPix): string {
  if (nome.length > 25) throw new Error("Pix: o nome do recebedor passa de 25 caracteres");
  if (cidade.length > 15) throw new Error("Pix: a cidade passa de 15 caracteres");
  if (txid !== "***" && !/^[A-Za-z0-9]{1,25}$/.test(txid)) {
    throw new Error("Pix: o txid aceita só letras e números, até 25 caracteres");
  }

  // A conta inteira (arranjo + chave + mensagem) cabe em 99 caracteres; campo() confere.
  const conta =
    campo("00", "br.gov.bcb.pix") + campo("01", chave) + (mensagem ? campo("02", mensagem) : "");

  const semCrc =
    campo("00", "01") + // versão do formato
    campo("26", conta) + // conta Pix: identificador do arranjo + chave
    campo("52", "0000") + // categoria do recebedor (não informada)
    campo("53", "986") + // moeda: real
    (valor !== undefined ? campo("54", valor.toFixed(2)) : "") +
    campo("58", "BR") +
    campo("59", nome) +
    campo("60", cidade) +
    campo("62", campo("05", txid)) +
    "6304"; // o CRC cobre também o próprio ID e tamanho

  return semCrc + crc16(semCrc);
}
