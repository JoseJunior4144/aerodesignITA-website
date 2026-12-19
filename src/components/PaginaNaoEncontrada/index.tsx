import Link from "next/link";
import id from "@/styles/identidade.module.css";

// Miolo da página de erro 404. Quem usa põe a moldura do site em volta.
export default function PaginaNaoEncontrada() {
  return (
    <main className={`${id.miolo} ${id.secao} ${id.secaoFinal}`}>
      <p className={id.rotulo}>Erro 404</p>
      <h1 className={id.secaoTitulo}>Página não encontrada</h1>
      <div className={id.regua} />
      <p className={id.secaoTexto}>O endereço pode ter mudado, ou a página ainda não existe.</p>
      <div className={id.acoes}>
        <Link href="/" className={`${id.botao} ${id.botaoAzul}`}>
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
