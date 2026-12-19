// Apps de banco do bloco "Pelo app do seu banco" da página /vaquinha.
//
// No celular, tocar num banco copia o código Pix e abre o app:
// - com `linkDireto` para aquele aparelho, o app abre sem passar pela loja;
// - sem ele, abre a página do app na loja, que mostra "Abrir" para quem já tem o app.
//
// `android` e `appStore` foram conferidos nas lojas em 18/12/2026 (o pacote
// existe na Play Store e o número existe na App Store brasileira, com o nome certo).
//
// Nenhum banco documenta um link que caia na tela de Pix. O `linkDireto` abre o
// app na tela inicial, com o código Pix já copiado.
//
// Situação em 18/12/2026, testada num Android: Nubank, Itaú, Bradesco e PicPay
// abrem direto; os outros seis vão pela Play Store.
// - Mercado Pago: os endereços que o app declara abriram site, com o app instalado.
// - Banco do Brasil, Inter e C6: os endereços declarados não abriram o app, mas
//   não ficou registrado se o app estava instalado na hora. Vale um novo teste.
// - Caixa e Santander: os apps não declaram nenhum endereço.
// Também não funcionaram, no mesmo teste: o formato pix:// do Banco Central (nenhum
// app aceitou) e os links da Play Store que pedem para abrir o app (market://launch
// e launch=true), que só mostram a página da loja.
// No iPhone nada foi testado: lá todos vão pela App Store.

export type Banco = {
  id: string;
  nome: string;
  /** Pacote do app na Play Store. */
  android: string;
  /** Número do app na App Store. */
  appStore: string;
  /**
   * Endereço https que o próprio app declara como dele (App Link no Android,
   * link universal no iPhone). Tocado numa página, abre o app direto.
   * Só preencher para o aparelho em que foi testado com o app instalado:
   * se não funcionar, a pessoa cai num site e sai da página da vaquinha.
   */
  linkDireto?: { android?: string; iphone?: string };
};

export const bancos: Banco[] = [
  {
    id: "nubank",
    nome: "Nubank",
    android: "com.nu.production",
    appStore: "814456780",
    // Android testado em 18/12/2026: abre o app na tela inicial.
    // O app declara o mesmo endereço para iPhone, mas lá ainda falta testar.
    linkDireto: { android: "https://nuapp.nubank.com.br/" },
  },
  {
    id: "itau",
    nome: "Itaú",
    android: "com.itau",
    appStore: "474505665",
    // Android testado em 18/12/2026: abre o app (sem conta, para na tela de entrada).
    linkDireto: { android: "https://www.itau.com.br/mobilepf/" },
  },
  // Testado em 18/12/2026 no Android: os endereços que o app declara (bb.com.br/pagaroureceber) abriram site.
  { id: "bb", nome: "Banco do Brasil", android: "br.com.bb.android", appStore: "330984271" },
  {
    id: "bradesco",
    nome: "Bradesco",
    android: "com.bradesco",
    appStore: "336954985",
    // Android testado em 18/12/2026: abre o app. O caminho /deeplink/ do mesmo endereço abriu site.
    linkDireto: { android: "https://banco.bradesco/app_redirect/pix" },
  },
  { id: "caixa", nome: "Caixa", android: "br.com.gabba.Caixa", appStore: "490813624" },
  { id: "santander", nome: "Santander", android: "com.santander.app", appStore: "613365711" },
  { id: "inter", nome: "Inter", android: "br.com.intermedium", appStore: "839711154" },
  { id: "c6", nome: "C6 Bank", android: "com.c6bank.app", appStore: "1463463143" },
  {
    id: "picpay",
    nome: "PicPay",
    android: "com.picpay",
    appStore: "561524792",
    // Android testado em 18/12/2026, na própria página da vaquinha: abre o app.
    linkDireto: { android: "https://app.picpay.com/" },
  },
  { id: "mercadopago", nome: "Mercado Pago", android: "com.mercadopago.wallet", appStore: "925436649" },
];
