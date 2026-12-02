// Regras das análises salvas, compartilhadas entre as Server Actions e os
// formulários. Os limites batem com os CHECKs da migration de `analises`.

export const TITULO_MAX = 100;
export const DESCRICAO_MAX = 1000;

// O globo usa "states"/"regions"; o banco guarda "estados"/"regioes".
const NIVEL_PARA_BANCO = { states: "estados", regions: "regioes" };
const NIVEL_PARA_GLOBO = { estados: "states", regioes: "regions" };

export const NOME_DO_NIVEL = { estados: "Estados", regioes: "Regiões" };

const SLUG_REGEX = /^[a-z0-9_-]{1,50}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ANO_MIN = 1872; // primeiro censo do Brasil
const ANO_MAX = 2100;

export function nivelParaGlobo(nivel) {
  return NIVEL_PARA_GLOBO[nivel] ?? "states";
}

export function idValido(id) {
  return typeof id === "string" && UUID_REGEX.test(id);
}

// Conta caracteres como o Postgres (char_length), não unidades UTF-16.
function tamanho(texto) {
  return [...texto].length;
}

function texto(formData, campo) {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor.trim() : "";
}

// Valida os campos editáveis (título, descrição, pública) e, com
// `comConfiguracao`, também a configuração do globo (nível, indicador, ano).
// Retorna { dados } ou { erros } com uma mensagem por campo.
export function validarAnalise(formData, { comConfiguracao = false } = {}) {
  const erros = {};

  const titulo = texto(formData, "titulo");
  if (!titulo) {
    erros.titulo = "Informe um título.";
  } else if (tamanho(titulo) > TITULO_MAX) {
    erros.titulo = `O título pode ter no máximo ${TITULO_MAX} caracteres.`;
  }

  const descricao = texto(formData, "descricao");
  if (tamanho(descricao) > DESCRICAO_MAX) {
    erros.descricao = `A descrição pode ter no máximo ${DESCRICAO_MAX} caracteres.`;
  }

  const dados = {
    titulo,
    descricao: descricao || null,
    publica: formData.get("publica") === "on",
  };

  if (comConfiguracao) {
    const nivel = NIVEL_PARA_BANCO[texto(formData, "nivel")];
    if (!nivel) {
      erros.nivel = "Nível de visualização inválido.";
    }

    const indicador = texto(formData, "indicador");
    if (indicador && !SLUG_REGEX.test(indicador)) {
      erros.indicador = "Indicador inválido.";
    }

    const anoTexto = texto(formData, "ano");
    const ano = anoTexto ? Number(anoTexto) : null;
    if (
      anoTexto &&
      (!Number.isInteger(ano) || ano < ANO_MIN || ano > ANO_MAX)
    ) {
      erros.ano = `O ano deve estar entre ${ANO_MIN} e ${ANO_MAX}.`;
    }

    dados.nivel = nivel;
    dados.indicador_x = indicador || null;
    dados.ano = ano;
  }

  if (Object.keys(erros).length > 0) {
    return { erros };
  }
  return { dados };
}
