import localFont from "next/font/local";

// Fontes servidas pelo próprio site (variáveis, licença OFL), sem depender do Google no build.
// Quem usa aplica a `.variable` de cada uma no elemento de fora da página.

// Páginas do site: as fontes do site de 2024. Space Grotesk nos títulos, Inter no texto
// e Oswald no menu.
export const spaceGrotesk = localFont({
  src: "./space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--fonte-grotesk",
  display: "swap",
});

export const inter = localFont({
  src: "./inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--fonte-inter",
  display: "swap",
});

// Página da vaquinha (visual do post do Instagram): Oswald nos títulos e números, Arimo no texto.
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
