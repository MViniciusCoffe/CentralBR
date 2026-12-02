const ORIGEM_FICTICIA = "http://centralbr.invalid";

// Aceita só caminhos internos ("/minhas-analises"), nunca "//site.com",
// "/\site.com" ou URLs absolutas, para o ?next= do login não virar um
// redirecionamento aberto. O parser de URL resolve casos como "/\t/site.com",
// que o navegador transformaria em "//site.com".
export function caminhoSeguro(valor, padrao = "/") {
  if (typeof valor !== "string" || !valor.startsWith("/")) {
    return padrao;
  }

  try {
    const url = new URL(valor, ORIGEM_FICTICIA);
    if (url.origin !== ORIGEM_FICTICIA) return padrao;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return padrao;
  }
}
