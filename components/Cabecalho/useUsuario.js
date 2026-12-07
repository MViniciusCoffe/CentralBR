"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { sair as sairNoServidor } from "../../app/actions/auth";
import { createClient } from "../../lib/supabase/client";

function clienteOuNulo() {
  try {
    return createClient();
  } catch {
    return null; // Supabase não configurado: o site funciona sem login.
  }
}

// Usuário logado, lido no navegador. Fica no cliente de propósito: se o layout
// raiz lesse os cookies no servidor, todas as páginas virariam dinâmicas e a
// geração estática de /estado/[uf] (issue #9) deixaria de funcionar.
//
// Serve só para exibir o menu. Quem protege dados é o servidor (getUser nas
// páginas e Server Actions) e a RLS do banco.
//
// usuario: undefined = carregando; null = sem login; { email } = logado.
export function useUsuario() {
  const supabase = useMemo(clienteOuNulo, []);
  const pathname = usePathname();
  const [usuario, setUsuario] = useState(undefined);

  // O login acontece numa Server Action, que grava o cookie e redireciona.
  // Por isso a sessão é relida a cada troca de página (getSession só lê o
  // cookie, sem ir à rede).
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname é o gatilho de propósito
  useEffect(() => {
    if (!supabase) {
      setUsuario(null);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setUsuario(user ? { email: user.email } : null);
    });
  }, [supabase, pathname]);

  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      setUsuario(sessao?.user ? { email: sessao.user.email } : null);
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  // Sair é a Server Action de auth (issue #10): ela encerra a sessão, apaga
  // os cookies e redireciona para o globo. O menu troca para "Entrar" na hora,
  // sem esperar a navegação.
  const sair = useCallback(async () => {
    setUsuario(null);
    await sairNoServidor();
  }, []);

  return { usuario, sair };
}
