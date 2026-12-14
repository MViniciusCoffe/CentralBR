import styles from "../../../styles/Paginas.module.css";

// Aparece enquanto a página do estado é carregada (ex.: na primeira visita
// depois de uma revalidação, ou numa navegação sem prefetch).
export default function CarregandoEstado() {
  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <output className={styles.carregando}>
          <span className={styles.girando} aria-hidden="true" />
          Carregando estado…
        </output>
      </main>
    </div>
  );
}
