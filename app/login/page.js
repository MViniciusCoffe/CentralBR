import Link from "next/link";
import { redirect } from "next/navigation";
import { caminhoSeguro } from "../../lib/redirecionamento";
import { createClient, supabaseConfigurado } from "../../lib/supabase/server";
import styles from "../../styles/Paginas.module.css";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Entrar · CentralBR",
};

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const destino = caminhoSeguro(next);

  if (supabaseConfigurado()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect(destino);
  }

  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <div className={styles.cabecalho}>
          <h1>Entrar</h1>
          <Link href="/" className={styles.link}>
            Voltar ao globo
          </Link>
        </div>
        <div className={styles.cartao}>
          <LoginForm destino={destino} />
        </div>
      </main>
    </div>
  );
}
