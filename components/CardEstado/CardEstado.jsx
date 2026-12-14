import Link from "next/link";
import styles from "./CardEstado.module.css";

// Card do estado clicado no globo, com o link para a página dele.
export function CardEstado({ estado, onFechar }) {
  if (!estado) return null;

  return (
    <aside
      className={styles.card}
      aria-label={`Estado selecionado: ${estado.nome}`}
    >
      <div className={styles.topo}>
        <strong>{estado.nome}</strong>
        <span className={styles.sigla}>{estado.uf}</span>
        <button
          type="button"
          className={styles.fechar}
          onClick={onFechar}
          aria-label="Fechar"
        >
          ×
        </button>
      </div>
      <Link href={`/estado/${estado.uf}`} className={styles.link}>
        Ver bandeira e indicadores →
      </Link>
    </aside>
  );
}
