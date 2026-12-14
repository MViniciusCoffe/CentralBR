import {
  extremos,
  formatarValor,
  INTERPOLADOR,
} from "../../lib/escalaIndicador";
import styles from "./LegendaIndicador.module.css";

// Amostras da mesma paleta do globo, do mínimo (0) ao máximo (1).
const GRADIENTE = `linear-gradient(to right, ${Array.from(
  { length: 11 },
  (_, i) => INTERPOLADOR(i / 10),
).join(", ")})`;

export function LegendaIndicador({ indicador, valores, indicadorAltura }) {
  const limites = extremos(valores);
  if (!limites) return null;

  return (
    <figure className={styles.legenda} aria-label="Legenda do mapa">
      <figcaption className={styles.titulo}>{indicador.nome}</figcaption>
      <p className={styles.ano}>Dados de {indicador.ano}</p>
      <div className={styles.gradiente} style={{ background: GRADIENTE }} />
      <div className={styles.extremos}>
        <span>{formatarValor(limites.min, indicador.unidade)}</span>
        <span>{formatarValor(limites.max, indicador.unidade)}</span>
      </div>
      {indicadorAltura && (
        <p className={styles.altura}>
          Altura: {indicadorAltura.nome} ({indicadorAltura.ano})
        </p>
      )}
    </figure>
  );
}
