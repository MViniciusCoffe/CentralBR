import { createClient } from "../../lib/supabase/server";

// Equivale ao getServerSideProps da versão Pages Router: consulta a cada acesso.
export const dynamic = "force-dynamic";

export default async function SupabaseTestPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("connection_test")
    .select("id, message, created_at")
    .order("id")
    .limit(5);

  const rows = data ?? [];

  return (
    <main>
      <h1>Teste de conexão com o Supabase</h1>
      {error ? (
        <p role="alert">Falha ao consultar connection_test: {error.message}</p>
      ) : (
        <>
          <p>Consulta executada no servidor com sucesso.</p>
          <pre>{JSON.stringify(rows, null, 2)}</pre>
        </>
      )}
    </main>
  );
}
