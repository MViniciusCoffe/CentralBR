import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { criarClientePublico } from "../../../lib/supabase/publico";
import { buscarEstado, ESTADOS, siglaDaRegiao } from "../../../lib/ufs";
import styles from "../../../styles/Paginas.module.css";

// Só existem as 27 páginas de generateStaticParams: /estado/XX dá 404.
export const dynamicParams = false;

// Página estática, refeita no máximo uma vez por dia (ISR).
export const revalidate = 86400;

export function generateStaticParams() {
  return ESTADOS.map(({ uf }) => ({ uf }));
}

export async function generateMetadata({ params }) {
  const { uf } = await params;
  const estado = buscarEstado(uf);
  if (!estado) return {};
  const { nome } = estado;
  return {
    title: nome,
    description: `Bandeira, região e indicadores do IBGE de ${nome} (${uf}).`,
  };
}

const formatarNumero = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

// Todos os indicadores da UF, em todos os anos que o banco tiver.
async function buscarIndicadores(uf) {
  const supabase = criarClientePublico();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("valores")
    .select("ano, valor, indicadores (slug, nome, unidade, fonte)")
    .eq("uf", uf);

  // Erro aqui interrompe a geração: no build ele aparece, e numa revalidação
  // o Next continua servindo a última versão boa da página.
  if (error) {
    throw new Error(
      `Falha ao buscar os indicadores de ${uf}: ${error.message}`,
    );
  }

  return data
    .map(({ ano, valor, indicadores }) => ({ ...indicadores, ano, valor }))
    .sort(
      (a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR") || Number(b.ano) - Number(a.ano),
    );
}

export default async function EstadoPage({ params }) {
  // No Next 15+ params é uma Promise.
  const { uf } = await params;
  const estado = buscarEstado(uf);
  // dynamicParams = false já barra UFs fora da lista. Esta checagem cobre o
  // caso do Windows, onde /estado/rn acha o arquivo RN.html (o disco não
  // diferencia maiúsculas) e, ao revalidar, chegaria aqui com "rn".
  if (!estado) notFound();
  const { nome, regiao, de } = estado;
  const indicadores = await buscarIndicadores(uf);

  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <Link href="/estados" className={styles.link}>
          ← Todos os estados
        </Link>

        <section className={`${styles.cartao} ${styles.estado}`}>
          <Image
            src={`/img/bandeiras/${uf}.svg`}
            alt={`Bandeira ${de} ${nome}`}
            width={240}
            height={168}
            priority
            className={styles.bandeira}
          />
          <div className={styles.estadoInfo}>
            <h1>
              {nome} <span className={styles.selo}>{uf}</span>
            </h1>
            <p>
              Região{" "}
              <Link
                href={`/estados?regiao=${siglaDaRegiao(regiao)}`}
                className={styles.link}
              >
                {regiao}
              </Link>
            </p>
          </div>
        </section>

        <section className={styles.cartao}>
          <h2>Indicadores</h2>

          {indicadores === null && (
            <p className={styles.erro} role="alert">
              O Supabase não está configurado, então os indicadores não puderam
              ser carregados.
            </p>
          )}

          {indicadores?.length === 0 && (
            <p className={styles.meta}>
              Nenhum indicador cadastrado. Rode npm run seed:ibge.
            </p>
          )}

          {indicadores?.length > 0 && (
            <div className={styles.tabelaRolavel}>
              <table className={styles.tabela}>
                <thead>
                  <tr>
                    <th scope="col">Indicador</th>
                    <th scope="col" className={styles.numero}>
                      Valor
                    </th>
                    <th scope="col">Unidade</th>
                    <th scope="col">Ano</th>
                    <th scope="col">Fonte</th>
                  </tr>
                </thead>
                <tbody>
                  {indicadores.map(
                    ({ slug, nome: indicador, unidade, fonte, ano, valor }) => (
                      <tr key={`${slug}-${ano}`}>
                        <th scope="row">{indicador}</th>
                        <td className={styles.numero}>
                          {formatarNumero.format(Number(valor))}
                        </td>
                        <td>{unidade}</td>
                        <td>{ano}</td>
                        <td>
                          <a
                            href={fonte}
                            className={styles.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            IBGE
                          </a>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
