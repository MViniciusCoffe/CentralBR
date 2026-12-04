import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const YEAR = 2022;
const AGGREGATE_ID = "4714";
const SOURCE = `https://sidra.ibge.gov.br/tabela/${AGGREGATE_ID}`;
const STATES_GEOJSON_URL = new URL(
  "../public/data/brazil_states.json",
  import.meta.url,
);
const INDICATORS = [
  { variableId: "93", slug: "populacao_residente" },
  { variableId: "6318", slug: "area_territorial" },
  { variableId: "614", slug: "densidade_demografica" },
];

async function loadMapStateCodes() {
  const mapData = JSON.parse(await readFile(STATES_GEOJSON_URL, "utf8"));
  const geometries = mapData.objects?.brazil_states?.geometries;
  if (!Array.isArray(geometries) || geometries.length !== 27) {
    throw new Error(
      "brazil_states.json precisa conter as geometrias das 27 UFs.",
    );
  }

  const statesByIbgeCode = new Map();
  for (const { properties } of geometries) {
    const uf = properties?.sigla;
    const code = String(properties?.codigo_ibg ?? "").trim();
    if (
      typeof uf !== "string" ||
      !/^[A-Z]{2}$/.test(uf) ||
      !/^\d{2}$/.test(code) ||
      statesByIbgeCode.has(code)
    ) {
      throw new Error(
        `UF ou codigo_ibg inválido/duplicado em brazil_states.json: ${uf} (${code}).`,
      );
    }

    statesByIbgeCode.set(code, uf);
  }

  return statesByIbgeCode;
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${name}`);
  }
  return value;
}

async function fetchIbgeData() {
  const variableIds = INDICATORS.map(({ variableId }) => variableId).join("|");
  const url = new URL(
    `https://servicodados.ibge.gov.br/api/v3/agregados/${AGGREGATE_ID}/periodos/${YEAR}/variaveis/${variableIds}`,
  );
  url.searchParams.set("localidades", "N3[all]");

  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    throw new Error(
      `API do IBGE retornou HTTP ${response.status}: ${await response.text()}`,
    );
  }

  return response.json();
}

function buildIndicatorRows(apiData, statesByIbgeCode) {
  if (!Array.isArray(apiData) || apiData.length !== INDICATORS.length) {
    throw new Error(
      "A API do IBGE não retornou os três indicadores esperados.",
    );
  }

  const indicators = [];
  const values = [];

  for (const config of INDICATORS) {
    const indicator = apiData.find(
      ({ id }) => String(id) === config.variableId,
    );
    const series = indicator?.resultados?.[0]?.series;
    if (
      !indicator ||
      !Array.isArray(series) ||
      series.length !== statesByIbgeCode.size
    ) {
      throw new Error(
        `Resposta incompleta do IBGE para o indicador ${config.slug}.`,
      );
    }

    indicators.push({
      slug: config.slug,
      nome: indicator.variavel,
      unidade: indicator.unidade,
      fonte: SOURCE,
      ano: YEAR,
    });

    const observedStates = new Set();
    for (const item of series) {
      const code = String(item.localidade?.id).padStart(2, "0");
      const uf = statesByIbgeCode.get(code);
      const rawValue = item.serie?.[String(YEAR)];
      const value = Number(rawValue);

      if (
        !uf ||
        observedStates.has(code) ||
        rawValue === undefined ||
        rawValue === null ||
        !Number.isFinite(value)
      ) {
        throw new Error(
          `Valor ausente, inválido ou duplicado para ${config.slug}, código IBGE ${code}.`,
        );
      }

      observedStates.add(code);
      values.push({
        uf,
        slug: config.slug,
        ano: YEAR,
        valor: value,
      });
    }
  }

  return { indicators, values };
}

async function main() {
  const statesByIbgeCode = await loadMapStateCodes();
  const supabase = createClient(
    requiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: states, error: statesError } = await supabase
    .from("estados")
    .select("uf,codigo_ibge");
  if (statesError) {
    throw new Error(
      `Não foi possível consultar estados no Supabase: ${statesError.message}`,
    );
  }
  if (states?.length !== statesByIbgeCode.size) {
    throw new Error(
      "A tabela estados precisa conter as 27 unidades federativas antes do seed.",
    );
  }

  const databaseCodesByUf = new Map(
    states.map(({ uf, codigo_ibge }) => [
      uf,
      String(codigo_ibge).trim().padStart(2, "0"),
    ]),
  );
  for (const [code, uf] of statesByIbgeCode) {
    if (databaseCodesByUf.get(uf) !== code) {
      throw new Error(
        `codigo_ibge do Supabase para ${uf} não corresponde ao codigo_ibg do mapa (${code}).`,
      );
    }
  }

  const apiData = await fetchIbgeData();
  const { indicators, values } = buildIndicatorRows(apiData, statesByIbgeCode);

  const { data: savedIndicators, error: indicatorsError } = await supabase
    .from("indicadores")
    .upsert(indicators, { onConflict: "slug" })
    .select("id,slug");
  if (indicatorsError) {
    throw new Error(
      `Não foi possível salvar indicadores: ${indicatorsError.message}`,
    );
  }
  if (savedIndicators?.length !== indicators.length) {
    throw new Error("O Supabase não retornou todos os indicadores salvos.");
  }

  const indicatorIds = new Map(
    savedIndicators.map(({ id, slug }) => [slug, id]),
  );
  const valueRows = values.map(({ slug, ...value }) => ({
    ...value,
    indicador_id: indicatorIds.get(slug),
  }));
  if (valueRows.some(({ indicador_id }) => !indicador_id)) {
    throw new Error(
      "Não foi possível associar todos os valores aos indicadores salvos.",
    );
  }

  const { error: valuesError } = await supabase
    .from("valores")
    .upsert(valueRows, { onConflict: "uf,indicador_id,ano" });
  if (valuesError) {
    throw new Error(`Não foi possível salvar valores: ${valuesError.message}`);
  }

  process.stdout.write(
    `Seed concluído: ${indicators.length} indicadores e ${valueRows.length} valores do IBGE (${YEAR}).\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`Falha ao importar dados do IBGE: ${error}\n`);
  process.exitCode = 1;
});
