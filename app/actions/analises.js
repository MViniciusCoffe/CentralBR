"use server";

// Server Actions podem ser chamadas por qualquer um que conheça o endpoint,
// com quaisquer argumentos. Por isso cada action confere o usuário no
// servidor, valida a entrada e filtra pelo dono, além da RLS do banco.

import { revalidatePath } from "next/cache";
import { idValido, validarAnalise } from "../../lib/analises";
import { createClient, supabaseConfigurado } from "../../lib/supabase/server";

const ERRO_LOGIN = "Você precisa entrar na sua conta para fazer isso.";
const ERRO_CAMPOS = "Corrija os campos destacados.";
const ERRO_NAO_ENCONTRADA = "Análise não encontrada.";

async function usuarioLogado() {
  if (!supabaseConfigurado()) {
    return { erro: "O Supabase não está configurado neste ambiente." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { erro: ERRO_LOGIN };
  }
  return { supabase, user };
}

function falha(operacao, error) {
  console.error(`Falha ao ${operacao} análise:`, error.message);
  return {
    ok: false,
    erro: `Não foi possível ${operacao} a análise. Tente novamente.`,
  };
}

export async function criarAnalise(formData) {
  const { supabase, user, erro } = await usuarioLogado();
  if (erro) return { ok: false, erro };

  if (!(formData instanceof FormData)) {
    return { ok: false, erro: ERRO_CAMPOS };
  }

  const { dados, erros } = validarAnalise(formData, { comConfiguracao: true });
  if (erros) return { ok: false, erro: ERRO_CAMPOS, erros };

  const { data, error } = await supabase
    .from("analises")
    .insert({ ...dados, user_id: user.id })
    .select("id")
    .single();

  if (error) return falha("salvar", error);

  revalidatePath("/minhas-analises");
  return { ok: true, id: data.id };
}

export async function atualizarAnalise(id, formData) {
  const { supabase, user, erro } = await usuarioLogado();
  if (erro) return { ok: false, erro };

  if (!idValido(id)) return { ok: false, erro: ERRO_NAO_ENCONTRADA };
  if (!(formData instanceof FormData)) {
    return { ok: false, erro: ERRO_CAMPOS };
  }

  // Só título, descrição e visibilidade são editáveis.
  const { dados, erros } = validarAnalise(formData);
  if (erros) return { ok: false, erro: ERRO_CAMPOS, erros };

  const { data, error } = await supabase
    .from("analises")
    .update(dados)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) return falha("atualizar", error);
  if (data.length === 0) return { ok: false, erro: ERRO_NAO_ENCONTRADA };

  revalidatePath("/minhas-analises");
  return { ok: true };
}

export async function excluirAnalise(id) {
  const { supabase, user, erro } = await usuarioLogado();
  if (erro) return { ok: false, erro };

  if (!idValido(id)) return { ok: false, erro: ERRO_NAO_ENCONTRADA };

  const { data, error } = await supabase
    .from("analises")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) return falha("excluir", error);
  if (data.length === 0) return { ok: false, erro: ERRO_NAO_ENCONTRADA };

  revalidatePath("/minhas-analises");
  return { ok: true };
}
