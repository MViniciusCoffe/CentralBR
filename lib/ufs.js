// As 27 unidades federativas: a mesma lista que a migration
// 20261130160000_dados_ibge.sql grava na tabela estados. Fica também aqui
// porque não muda e é o que define quais páginas /estado/[uf] existem: o
// build gera as 27 sem depender do banco para saber quais são.
// "de" é a preposição certa para o nome ("bandeira do Acre", "de Goiás").
export const ESTADOS = [
  { uf: "AC", nome: "Acre", regiao: "Norte", de: "do" },
  { uf: "AL", nome: "Alagoas", regiao: "Nordeste", de: "de" },
  { uf: "AM", nome: "Amazonas", regiao: "Norte", de: "do" },
  { uf: "AP", nome: "Amapá", regiao: "Norte", de: "do" },
  { uf: "BA", nome: "Bahia", regiao: "Nordeste", de: "da" },
  { uf: "CE", nome: "Ceará", regiao: "Nordeste", de: "do" },
  { uf: "DF", nome: "Distrito Federal", regiao: "Centro-Oeste", de: "do" },
  { uf: "ES", nome: "Espírito Santo", regiao: "Sudeste", de: "do" },
  { uf: "GO", nome: "Goiás", regiao: "Centro-Oeste", de: "de" },
  { uf: "MA", nome: "Maranhão", regiao: "Nordeste", de: "do" },
  { uf: "MG", nome: "Minas Gerais", regiao: "Sudeste", de: "de" },
  { uf: "MS", nome: "Mato Grosso do Sul", regiao: "Centro-Oeste", de: "de" },
  { uf: "MT", nome: "Mato Grosso", regiao: "Centro-Oeste", de: "de" },
  { uf: "PA", nome: "Pará", regiao: "Norte", de: "do" },
  { uf: "PB", nome: "Paraíba", regiao: "Nordeste", de: "da" },
  { uf: "PE", nome: "Pernambuco", regiao: "Nordeste", de: "de" },
  { uf: "PI", nome: "Piauí", regiao: "Nordeste", de: "do" },
  { uf: "PR", nome: "Paraná", regiao: "Sul", de: "do" },
  { uf: "RJ", nome: "Rio de Janeiro", regiao: "Sudeste", de: "do" },
  { uf: "RN", nome: "Rio Grande do Norte", regiao: "Nordeste", de: "do" },
  { uf: "RO", nome: "Rondônia", regiao: "Norte", de: "de" },
  { uf: "RR", nome: "Roraima", regiao: "Norte", de: "de" },
  { uf: "RS", nome: "Rio Grande do Sul", regiao: "Sul", de: "do" },
  { uf: "SC", nome: "Santa Catarina", regiao: "Sul", de: "de" },
  { uf: "SE", nome: "Sergipe", regiao: "Nordeste", de: "de" },
  { uf: "SP", nome: "São Paulo", regiao: "Sudeste", de: "de" },
  { uf: "TO", nome: "Tocantins", regiao: "Norte", de: "do" },
];

// Siglas das regiões, no formato que /estados?regiao= aceita, e o nome que a
// tabela estados guarda.
export const REGIOES = {
  N: "Norte",
  NE: "Nordeste",
  CO: "Centro-Oeste",
  SE: "Sudeste",
  S: "Sul",
};

const POR_SIGLA = new Map(ESTADOS.map((estado) => [estado.uf, estado]));

export function buscarEstado(uf) {
  return POR_SIGLA.get(uf) ?? null;
}

// "Centro-Oeste" → "CO".
export function siglaDaRegiao(nome) {
  return Object.keys(REGIOES).find((sigla) => REGIOES[sigla] === nome);
}
