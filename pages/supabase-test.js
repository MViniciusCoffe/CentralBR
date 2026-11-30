import { createClient } from "../lib/supabase/server";

export async function getServerSideProps({ req, res }) {
  const supabase = createClient(req, res);
  const { data, error } = await supabase
    .from("connection_test")
    .select("id, message, created_at")
    .order("id")
    .limit(5);

  return {
    props: {
      rows: data ?? [],
      error: error?.message ?? null,
    },
  };
}

export default function SupabaseTestPage({ rows, error }) {
  return (
    <main>
      <h1>Teste de conexão com o Supabase</h1>
      {error ? (
        <p role="alert">Falha ao consultar connection_test: {error}</p>
      ) : (
        <>
          <p>Consulta executada no servidor com sucesso.</p>
          <pre>{JSON.stringify(rows, null, 2)}</pre>
        </>
      )}
    </main>
  );
}
