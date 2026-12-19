import localFont from "next/font/local";

// Identidade da equipe: Oswald nos títulos e números, Arimo no texto corrido.
// São fontes variáveis (licença OFL) servidas pelo próprio site, sem depender do Google no build.
// Quem usa aplica `arimo.variable` e `oswald.variable` no elemento de fora da página.
export const arimo = localFont({
  src: "./arimo-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--fonte-texto",
  display: "swap",
});

export const oswald = localFont({
  src: "./oswald-latin-wght-normal.woff2",
  weight: "200 700",
  variable: "--fonte-titulo",
  display: "swap",
});
