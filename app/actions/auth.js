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
  email_address_invalid: "Este e-mail não é aceito. Use outro endereço.",
  email_address_not_authorized:
    "O envio do e-mail de confirmação para este endereço não é permitido. Fale com quem administra o projeto.",
  signup_disabled: "O cadastro de novas contas está desativado.",
  over_email_send_rate_limit:
    "Limite de e-mails de confirmação atingido. Tente novamente mais tarde.",
  over_request_rate_limit:
    "Muitas tentativas seguidas. Aguarde alguns minutos.",
};

// Registra no servidor o código real do erro (sem o e-mail do usuário), para
// que mensagens genéricas na tela possam ser investigadas pelo log.
function mensagemDeErro(error, modo) {
  console.error(
    `Supabase Auth (${modo}): ${error.code ?? "sem código"} [${error.status ?? "?"}] ${error.message}`,
  );
  return MENSAGENS[error.code] ?? "Não foi possível concluir. Tente novamente.";
}

// Um único formulário em dois modos (abas): "Entrar" e "Criar conta".
export async function autenticar(_estadoAnterior, formData) {
  if (!supabaseConfigurado()) {
    return { erro: "O Supabase não está configurado neste ambiente." };
  }

  const modo = formData.get("modo") === "cadastrar" ? "cadastrar" : "entrar";
  const resultado = await autenticarNoModo(modo, formData);
  return resultado && { ...resultado, modo };
}

async function autenticarNoModo(modo, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  const destino = caminhoSeguro(formData.get("next"));

  if (!email || !senha) {
    return { erro: "Informe e-mail e senha.", email };
  }

  const supabase = await createClient();

  if (modo === "cadastrar") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
    });
    if (error) return { erro: mensagemDeErro(error, modo), email };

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
    if (error) return { erro: mensagemDeErro(error, modo), email };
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
