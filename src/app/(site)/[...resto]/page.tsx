import { notFound } from "next/navigation";

// Qualquer endereço que não seja de uma página cai aqui e vira erro 404 dentro da moldura do site
// (menu, rodapé e estilos). Sem esta rota o Next 14.1 mostra o not-found da raiz sem os estilos.
export default function EnderecoDesconhecido() {
  notFound();
}
