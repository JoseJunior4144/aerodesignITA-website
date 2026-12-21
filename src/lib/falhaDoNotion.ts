/**
 * O que fazer quando o Notion falha. Com o site no ar, o erro sobe: o Next continua servindo a última
 * página boa e tenta de novo na visita seguinte. Só durante a publicação, quando ainda não há página
 * anterior para manter, a falha é registrada e quem chamou usa os dados do repositório.
 */
export function trataFalhaDoNotion(oQue: string, erro: unknown): void {
  if (process.env.NEXT_PHASE !== "phase-production-build") throw erro;
  console.error(`${oQue}: o Notion falhou durante a publicação; valem os dados do repositório.`, erro);
}
