import { scaleLinear, scaleSequential } from "d3-scale";
import { interpolateYlOrRd } from "d3-scale-chromatic";

// Paleta sequencial do mapa coroplético: amarelo claro (mínimo) até
// vermelho escuro (máximo). O globo e a legenda usam a mesma.
export const INTERPOLADOR = interpolateYlOrRd;

// Altura dos estados quando há um segundo indicador: o mínimo fica quase
// rente ao globo e o máximo se destaca sem cobrir os vizinhos.
export const ALTITUDE_BASE = 0.01;
const ALTITUDE_MAXIMA = 0.12;

// Mínimo e máximo dos valores { UF: número } ou null se não houver valores.
export function extremos(valores) {
  const numeros = Object.values(valores ?? {});
  if (numeros.length === 0) return null;
  return { min: Math.min(...numeros), max: Math.max(...numeros) };
}

// Escala de cor entre o mínimo e o máximo do indicador.
export function criarEscalaCor(valores) {
  const limites = extremos(valores);
  if (!limites) return null;
  return scaleSequential(INTERPOLADOR).domain([limites.min, limites.max]);
}

// Escala de altura (polygonAltitude) entre o mínimo e o máximo do indicador.
export function criarEscalaAltitude(valores) {
  const limites = extremos(valores);
  if (!limites) return null;
  return scaleLinear()
    .domain([limites.min, limites.max])
    .range([ALTITUDE_BASE, ALTITUDE_MAXIMA]);
}

const formatador = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function formatarValor(valor, unidade) {
  const numero = formatador.format(valor);
  return unidade ? `${numero} ${unidade}` : numero;
}
