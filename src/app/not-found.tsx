import PaginaNaoEncontrada from "@/components/PaginaNaoEncontrada";
import SiteShell from "@/components/SiteShell";

// Reserva: os endereços que não existem são atendidos por (site)/[...resto], que mostra a mesma
// página já dentro da moldura do site. Este arquivo só entra em cena se um erro 404 nascer fora dela.
export default function NotFound() {
  return (
    <SiteShell>
      <PaginaNaoEncontrada />
    </SiteShell>
  );
}
