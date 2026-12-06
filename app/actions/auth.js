"use server";

// Mínimo de autenticação (issue #10) necessário para as análises salvas.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { caminhoSeguro } from "../../lib/redirecionamento";
import { createClient, supabaseConfigurado } from "../../lib/supabase/server";

const MENSAGENS = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed:
    "Confirme seu e-mail pelo link que enviamos antes de entrar.",
  user_already_exists: "Este e-mail já está cadastrado. Tente entrar.",
  email_exists: "Este e-mail já está cadastrado. Tente entrar.",
  weak_password: "Senha fraca: use pelo menos 6 caracteres.",
  over_email_send_rate_limit:
    "Muitas tentativas seguidas. Aguarde alguns minutos.",
  over_request_rate_limit:
    "Muitas tentativas seguidas. Aguarde alguns minutos.",
};

function mensagemDeErro(error) {
  return MENSAGENS[error.code] ?? "Não foi possível concluir. Tente novamente.";
}

// Um único formulário com dois botões: "Entrar" e "Criar conta".
export async function autenticar(_estadoAnterior, formData) {
  if (!supabaseConfigurado()) {
    return { erro: "O Supabase não está configurado neste ambiente." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  const destino = caminhoSeguro(formData.get("next"));
  const modo = formData.get("modo") === "cadastrar" ? "cadastrar" : "entrar";

  if (!email || !senha) {
    return { erro: "Informe e-mail e senha.", email };
  }

  const supabase = await createClient();

  if (modo === "cadastrar") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });
    if (error) return { erro: mensagemDeErro(error), email };

    // Com confirmação de e-mail ativada, o Supabase não abre a sessão.
    if (!data.session) {
      return {
        aviso:
          "Conta criada. Abra o link enviado para o seu e-mail e depois entre.",
        email,
      };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });
    if (error) return { erro: mensagemDeErro(error), email };
  }

  revalidatePath("/", "layout");
  redirect(destino);
}

export async function sair() {
  if (supabaseConfigurado()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}
