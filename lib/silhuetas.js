import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import mapaEstados from "../public/data/brazil_states.json";

// Ícone de cada UF: a silhueta do estado, tirada do mesmo TopoJSON que o globo
// usa. O caminho SVG é calculado no servidor; o navegador só recebe o <path>.
export const TAMANHO_SILHUETA = 32;

// O contorno original tem detalhe demais para 32px (~10 KB por estado).
// Pontos a menos de meio pixel do anterior não mudam o desenho: descartamos.
const DISTANCIA_MINIMA = 0.5;

function simplificar(saida) {
  let ultimo;
  let pendente;

  return {
    point(x, y) {
      if (
        ultimo &&
        Math.hypot(x - ultimo[0], y - ultimo[1]) < DISTANCIA_MINIMA
      ) {
        pendente = [x, y];
        return;
      }
      ultimo = [x, y];
      pendente = undefined;
      saida.point(x, y);
    },
    lineStart() {
      ultimo = undefined;
      pendente = undefined;
      saida.lineStart();
    },
    lineEnd() {
      // Mantém o último ponto de cada linha para o anel fechar no lugar certo.
      if (pendente) saida.point(...pendente);
      saida.lineEnd();
    },
    polygonStart: () => saida.polygonStart(),
    polygonEnd: () => saida.polygonEnd(),
    sphere: () => saida.sphere?.(),
  };
}

function calcularSilhuetas() {
  const { features } = feature(mapaEstados, mapaEstados.objects.brazil_states);
  const silhuetas = new Map();

  for (const estado of features) {
    // Cada estado ganha a própria projeção, ajustada ao quadrado do ícone.
    const projecao = geoMercator().fitSize(
      [TAMANHO_SILHUETA, TAMANHO_SILHUETA],
      estado,
    );
    const desenho = geoPath({
      stream: (saida) => projecao.stream(simplificar(saida)),
    }).digits(1);
    silhuetas.set(estado.properties.sigla, desenho(estado));
  }

  return silhuetas;
}

let cache;

export function silhuetaDoEstado(uf) {
  cache ??= calcularSilhuetas();
  return cache.get(uf) ?? null;
}
