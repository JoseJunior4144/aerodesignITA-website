// Endereço público do site, usado nos links de pré-visualização e de compartilhamento.
// Na Vercel vem do domínio de produção do projeto, então acompanha a troca de domínio.
export const enderecoDoSite = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://aerodesignita.vercel.app";
