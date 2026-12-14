import { idValido } from "../lib/analises";
import { createClient, supabaseConfigurado } from "../lib/supabase/server";
import HomeView from "./HomeView";

const ERRO_ANALISE =
  "Análise não encontrada. Ela pode ter sido excluída ou ser privada.";

// Busca no servidor a análise de /?analise=<id>. A RLS só devolve a análise
// se ela for do usuário logado ou estiver marcada como pública.
async function carregarAnalise(supabase, id) {
  if (!idValido(id)) return { erro: ERRO_ANALISE };

  const { data, error } = await supabase
    .from("analises")
    .select(
      "id, titulo, descricao, nivel, indicador_x, ano, camera_lat, camera_lng, camera_altitude",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Falha ao carregar análise:", error.message);
    return { erro: "Não foi possível carregar a análise. Tente novamente." };
  }
  if (!data) return { erro: ERRO_ANALISE };
  return { analise: data };
}

export default async function Home({ searchParams }) {
  const { analise: analiseId } = await searchParams;

  if (!supabaseConfigurado()) {
    return (
      <HomeView
        usuario={null}
        analise={null}
        erroAnalise={analiseId ? ERRO_ANALISE : null}
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { analise = null, erro = null } = analiseId
    ? await carregarAnalise(supabase, analiseId)
    : {};

  return (
    <HomeView
      usuario={user ? { email: user.email } : null}
      analise={analise}
      erroAnalise={erro}
    />
  );
}
