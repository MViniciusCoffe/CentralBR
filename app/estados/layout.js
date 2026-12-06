import styles from "../../styles/Paginas.module.css";

export const metadata = {
  title: "Estados",
  description: "Os 27 estados do Brasil com dados do IBGE.",
};

// Layout próprio da seção /estados (issue #2, exercício 3): moldura e título
// comuns, dentro do layout raiz (que já tem o cabeçalho). As páginas da seção
// só preenchem o conteúdo.
export default function EstadosLayout({ children }) {
  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <div className={styles.cabecalho}>
          <h1>Estados do Brasil</h1>
          <span className={styles.meta}>Fonte: IBGE, Censo 2022</span>
        </div>
        {children}
      </main>
    </div>
  );
}
