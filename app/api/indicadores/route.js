import { createClient } from "@supabase/supabase-js";

const SLUG_ALIASES = {
  populacao: "populacao_residente",
};

function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const allowedParams = new Set(["slug", "ano"]);
  const invalidParams = [...searchParams.keys()].filter(
    (param) => !allowedParams.has(param),
  );
  const slugValues = searchParams.getAll("slug");
  const yearValues = searchParams.getAll("ano");

  if (
    invalidParams.length > 0 ||
    slugValues.length > 1 ||
    yearValues.length > 1
  ) {
    return Response.json(
      { error: "Parâmetros inválidos. Use apenas slug e ano, sem repeti-los." },
      { status: 400 },
    );
  }

  const slug = slugValues[0];
  const yearParam = yearValues[0];

  if ((yearParam !== undefined && slug === undefined) || slug === "") {
    return Response.json(
      { error: "Informe um slug válido; ano só pode ser usado com slug." },
      { status: 400 },
    );
  }

  let year;
  if (yearParam !== undefined) {
    year = Number(yearParam);
    if (!/^\d{4}$/.test(yearParam) || year < 1872 || year > 9999) {
      return Response.json(
        { error: "Ano inválido. Informe um ano entre 1872 e 9999." },
        { status: 400 },
      );
    }
  }

  try {
    const supabase = createSupabaseClient();
    const { data: indicators, error: indicatorsError } = await supabase
      .from("indicadores")
      .select("id,slug,nome,unidade,fonte,ano")
      .order("nome");

    if (indicatorsError) {
      throw indicatorsError;
    }

    if (slug === undefined) {
      return Response.json({ indicadores: indicators });
    }

    const databaseSlug = SLUG_ALIASES[slug] ?? slug;
    const indicator = indicators.find(
      ({ slug: itemSlug }) => itemSlug === databaseSlug,
    );

    if (!indicator) {
      return Response.json(
        { error: `Indicador '${slug}' não encontrado.` },
        { status: 404 },
      );
    }

    const selectedYear = year ?? indicator.ano;
    // Sem ano, busca todos os anos: além dos valores do ano padrão, a resposta
    // traz "registros" com cada ano, para o cliente escolher o mais recente.
    let query = supabase
      .from("valores")
      .select("uf,ano,valor")
      .eq("indicador_id", indicator.id);
    if (year !== undefined) {
      query = query.eq("ano", year);
    }
    const { data: rows, error: valuesError } = await query
      .order("ano")
      .order("uf");

    if (valuesError) {
      throw valuesError;
    }

    const registros = rows.map(({ uf, ano, valor }) => {
      const numericValue = Number(valor);
      if (!Number.isFinite(numericValue)) {
        throw new Error(`Valor inválido para a UF ${uf} em ${ano}.`);
      }
      return { uf: uf.trim(), ano, valor: numericValue };
    });

    const valores = Object.fromEntries(
      registros
        .filter(({ ano }) => ano === selectedYear)
        .map(({ uf, valor }) => [uf, valor]),
    );

    return Response.json({
      indicador: { ...indicator, ano: selectedYear },
      valores,
      ...(year === undefined && { registros }),
    });
  } catch (error) {
    console.error("Failed to load indicators from Supabase:", error);
    return Response.json(
      { error: "Não foi possível consultar os indicadores." },
      { status: 500 },
    );
  }
}
