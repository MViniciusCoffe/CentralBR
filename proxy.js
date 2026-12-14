import { updateSession } from "./lib/supabase/proxy";

export async function proxy(request) {
  return updateSession(request);
}

export const config = {
  // Ignora arquivos estáticos (texturas, mapas, ícones) para não consultar o
  // Supabase a cada imagem ou JSON do globo.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|img/|data/|.*\\.(?:png|jpg|jpeg|gif|svg|webp|json)$).*)",
  ],
};
