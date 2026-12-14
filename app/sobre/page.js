import AuthorTab from "../../components/SettingsPanel/sections/aboutTabs/AuthorTab";
import ControlsTab from "../../components/SettingsPanel/sections/aboutTabs/ControlsTab";
import ProjectTab from "../../components/SettingsPanel/sections/aboutTabs/ProjectTab";
import SourcesTab from "../../components/SettingsPanel/sections/aboutTabs/SourcesTab";
import styles from "../../styles/Paginas.module.css";

export const metadata = {
  title: "Sobre",
  description:
    "O que é o CentralBR, quem fez, de onde vêm os dados e como usar o globo.",
};

// Mesmo conteúdo das abas "Sobre" do painel do globo, numa página própria
// (issue #2). As abas são componentes sem estado, então servem aos dois.
const SECOES = [
  { id: "projeto", Conteudo: ProjectTab },
  { id: "autor", Conteudo: AuthorTab },
  { id: "fontes", Conteudo: SourcesTab },
  { id: "controles", Conteudo: ControlsTab },
];

export default function SobrePage() {
  return (
    <div className={styles.pagina}>
      <main className={styles.conteudo}>
        <div className={styles.cabecalho}>
          <h1>Sobre</h1>
        </div>
        {SECOES.map(({ id, Conteudo }) => (
          <section
            key={id}
            id={id}
            className={`${styles.cartao} ${styles.texto}`}
          >
            <Conteudo />
          </section>
        ))}
      </main>
    </div>
  );
}
