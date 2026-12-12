import { createClient } from "@supabase/supabase-js";

// Cliente sem sessão, só para dados públicos (estados, indicadores, valores).
// Diferente de ./server.js, não lê cookies(): ler cookies torna a página
// dinâmica, e as páginas /estado/[uf] são geradas no build (estáticas).
// Devolve null se o .env.local não estiver configurado.
export function criarClientePublico() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    return null;
  }

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
