import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigurado } from "../../lib/supabase/server";
import styles from "../../styles/Paginas.module.css";
import { sair } from "../actions/auth";
import AnaliseItem from "./AnaliseItem";

// Depende do usuário logado: nunca pode ser pré-renderizada no build.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Minhas análises · CentralBR",
};

const formatarData = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export default async function MinhasAnalisesPage() {
  if (!supabaseConfigurado()) {
    redirect("/login?next=/minhas-analises");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/minhas-analises");
  }

  const { data, error } = await supabase
    .from("analises")
    .select(
      "id, titulo, descricao, nivel, indicador_x, ano, publica, created_at, updated_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const analises = (data ?? []).map((analise) => ({
    ...analise,
    criadaEm: formatarData.format(new Date(analise.created_at)),
    editada: analise.updated_at !== analise.created_at,
  }));

  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <div className={styles.cabecalho}>
          <h1>Minhas análises</h1>
          <div className={styles.acoes}>
            <span className={styles.meta}>{user.email}</span>
            <Link href="/" className={styles.link}>
              Voltar ao globo
            </Link>
            <form action={sair}>
              <button type="submit" className={styles.botaoSecundario}>
                Sair
              </button>
            </form>
          </div>
        </div>

        {error && (
          <p className={styles.erro} role="alert">
            Não foi possível carregar suas análises. Tente novamente.
          </p>
        )}

        {!error && analises.length === 0 && (
          <div className={styles.cartao}>
            <p>Você ainda não salvou nenhuma análise.</p>
            <p className={styles.meta}>
              Configure o globo e use o botão “Salvar análise” no topo da tela.
            </p>
          </div>
        )}

        {analises.length > 0 && (
          <ul className={styles.lista}>
            {analises.map((analise) => (
              <li key={analise.id}>
                <AnaliseItem analise={analise} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
