import Form from "next/form";
import Link from "next/link";
import { silhuetaDoEstado, TAMANHO_SILHUETA } from "../../lib/silhuetas";
import { createClient, supabaseConfigurado } from "../../lib/supabase/server";
import { REGIOES } from "../../lib/ufs";
import styles from "../../styles/Paginas.module.css";

// Valores aceitos em ?ordem=. Indicadores vêm em ordem decrescente (maior
// primeiro); o nome, em ordem alfabética.
const ORDENS = {
  nome: { rotulo: "Nome (A–Z)" },
  populacao: { rotulo: "População", slug: "populacao_residente" },
  area: { rotulo: "Área", slug: "area_territorial" },
  densidade: { rotulo: "Densidade", slug: "densidade_demografica" },
};

const COLUNAS = [
  { slug: "populacao_residente", titulo: "População", digitos: 0 },
  { slug: "area_territorial", titulo: "Área (km²)", digitos: 0 },
  { slug: "densidade_demografica", titulo: "hab/km²", digitos: 1 },
];

const formatadores = new Map(
  COLUNAS.map(({ slug, digitos }) => [
    slug,
    new Intl.NumberFormat("pt-BR", { maximumFractionDigits: digitos }),
  ]),
);

// "São Paulo" e "sao paulo" precisam casar na busca.
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

// ?regiao=S&regiao=N chega como array: vale o primeiro.
function primeiro(valor) {
  return Array.isArray(valor) ? valor[0] : valor;
}

async function buscarEstados(regiao) {
  const supabase = await createClient();

  let consulta = supabase
    .from("estados")
    .select("uf, nome, regiao")
    .order("nome");
  if (regiao) {
    consulta = consulta.eq("regiao", REGIOES[regiao]);
  }

  const [estados, indicadores, valores] = await Promise.all([
    consulta,
    supabase.from("indicadores").select("id, slug, ano"),
    supabase.from("valores").select("uf, indicador_id, ano, valor"),
  ]);

  const erro = estados.error ?? indicadores.error ?? valores.error;
  if (erro) {
    throw erro;
  }

  // Para cada UF, o valor de cada indicador no ano de referência dele.
  const slugPorId = new Map(
    indicadores.data.map(({ id, slug, ano }) => [id, { slug, ano }]),
  );
  const valoresPorUf = new Map();
  for (const { uf, indicador_id, ano, valor } of valores.data) {
    const indicador = slugPorId.get(indicador_id);
    if (!indicador || indicador.ano !== ano) continue;
    const sigla = uf.trim();
    if (!valoresPorUf.has(sigla)) valoresPorUf.set(sigla, {});
    valoresPorUf.get(sigla)[indicador.slug] = Number(valor);
  }

  return estados.data.map(({ uf, nome, regiao: nomeRegiao }) => {
    const sigla = uf.trim();
    return {
      uf: sigla,
      nome,
      regiao: nomeRegiao,
      valores: valoresPorUf.get(sigla) ?? {},
    };
  });
}

function filtrarEOrdenar(estados, { busca, ordem }) {
  const termo = normalizar(busca);
  const filtrados = termo
    ? estados.filter(
        ({ uf, nome }) =>
          normalizar(nome).includes(termo) || normalizar(uf) === termo,
      )
    : estados;

  const { slug } = ORDENS[ordem];
  if (!slug) {
    return filtrados; // Já vêm em ordem alfabética do banco.
  }
  // Sem valor vai para o fim.
  return filtrados.toSorted(
    (a, b) => (b.valores[slug] ?? -1) - (a.valores[slug] ?? -1),
  );
}

export default async function EstadosPage({ searchParams }) {
  // No Next 15+ searchParams é uma Promise.
  const {
    regiao: regiaoBruta = "",
    ordem: ordemBruta = "nome",
    busca: buscaBruta = "",
  } = await searchParams;

  // Valores fora da lista caem no padrão em vez de quebrar a página.
  const regiao = primeiro(regiaoBruta).toUpperCase();
  const regiaoValida = regiao in REGIOES ? regiao : "";
  const ordem = primeiro(ordemBruta) in ORDENS ? primeiro(ordemBruta) : "nome";
  const busca = String(primeiro(buscaBruta)).slice(0, 50);

  if (!supabaseConfigurado()) {
    return (
      <section className={styles.cartao}>
        <p className={styles.erro} role="alert">
          O Supabase não está configurado. Preencha o .env.local para ver os
          estados.
        </p>
      </section>
    );
  }

  let estados;
  try {
    estados = filtrarEOrdenar(await buscarEstados(regiaoValida), {
      busca,
      ordem,
    });
  } catch (erro) {
    console.error("Failed to load states from Supabase:", erro);
    return (
      <section className={styles.cartao}>
        <p className={styles.erro} role="alert">
          Não foi possível carregar os estados. Tente novamente.
        </p>
      </section>
    );
  }

  const filtrando = Boolean(regiaoValida || busca);

  return (
    <>
      {/* Os campos usam defaultValue: sem a key, numa navegação no cliente
          (como o "Limpar") o formulário não é recriado e mantém o texto
          digitado antes. A key muda com os filtros e recria os campos. */}
      <Form
        key={`${regiaoValida}|${ordem}|${busca}`}
        action="/estados"
        className={`${styles.cartao} ${styles.filtros}`}
      >
        <label className={styles.campo}>
          Região
          <select name="regiao" defaultValue={regiaoValida}>
            <option value="">Todas</option>
            {Object.entries(REGIOES).map(([sigla, nome]) => (
              <option key={sigla} value={sigla}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.campo}>
          Ordenar por
          <select name="ordem" defaultValue={ordem}>
            {Object.entries(ORDENS).map(([valor, { rotulo }]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.campo}>
          Buscar
          <input
            type="search"
            name="busca"
            defaultValue={busca}
            placeholder="Nome ou sigla"
            maxLength={50}
          />
        </label>
        <div className={styles.acoes}>
          <button type="submit" className={styles.botao}>
            Aplicar
          </button>
          {filtrando && (
            <Link href="/estados" className={styles.link}>
              Limpar
            </Link>
          )}
        </div>
      </Form>

      <p className={styles.meta} aria-live="polite">
        {estados.length === 1
          ? "1 estado encontrado"
          : `${estados.length} estados encontrados`}
      </p>

      {estados.length > 0 && (
        <div className={styles.tabelaRolavel}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th scope="col">
                  <span className={styles.somenteLeitor}>Mapa</span>
                </th>
                <th scope="col">Estado</th>
                <th scope="col">Região</th>
                {COLUNAS.map(({ slug, titulo }) => (
                  <th key={slug} scope="col" className={styles.numero}>
                    {titulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {estados.map(({ uf, nome, regiao: nomeRegiao, valores }) => (
                <tr key={uf}>
                  <td>
                    <svg
                      className={styles.silhueta}
                      viewBox={`0 0 ${TAMANHO_SILHUETA} ${TAMANHO_SILHUETA}`}
                      aria-hidden="true"
                    >
                      <path d={silhuetaDoEstado(uf)} />
                    </svg>
                  </td>
                  <th scope="row">
                    <Link href={`/estado/${uf}`} className={styles.link}>
                      {nome}
                    </Link>{" "}
                    <span className={styles.selo}>{uf}</span>
                  </th>
                  <td>{nomeRegiao}</td>
                  {COLUNAS.map(({ slug }) => (
                    <td key={slug} className={styles.numero}>
                      {valores[slug] === undefined
                        ? "—"
                        : formatadores.get(slug).format(valores[slug])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
