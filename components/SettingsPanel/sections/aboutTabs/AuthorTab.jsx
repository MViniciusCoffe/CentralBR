import { Fragment } from "react";

const COLEGAS = [
  {
    nome: "Isaac Vilton Ribeiro",
    github: "Isaac-Ribeiro",
    contribuicao:
      "Migrou o projeto para o App Router, configurou o Supabase, modelou o banco com os dados do IBGE e criou a API própria de indicadores (/api/indicadores).",
  },
  {
    nome: "Ícaro Nonato de Freitas",
    github: "Icaro-Nonato",
    contribuicao:
      "Implementou a autenticação com Supabase Auth (cadastro, login e logout), a página restrita /minhas-analises e o CRUD de análises salvas com Server Actions.",
  },
];

export default function AuthorTab() {
  return (
    <>
      <h2>Sobre os Autores</h2>

      <p>
        O CentralBR foi desenvolvido em equipe, como projeto de disciplina, por
        Marcus Vinícius, Isaac Vilton Ribeiro e Ícaro Nonato de Freitas.
      </p>

      <h3>Marcus Vinícius</h3>

      <p>
        Sou desenvolvedor interessado em tecnologia, programação e análise de
        dados. Tenho grande interesse em projetos que combinam visualização de
        dados, desenvolvimento web e exploração de informações públicas de forma
        interativa.
      </p>

      <p>
        Este projeto foi desenvolvido como uma forma de explorar tecnologias
        modernas de visualização geográfica e também como uma plataforma para
        análise de dados políticos, econômicos e sociais do Brasil. A ideia é
        transformar grandes volumes de dados em uma interface intuitiva que
        permita explorar o país de forma visual e informativa.
      </p>

      <p>
        Além do desenvolvimento web, tenho interesse em ciência de dados,
        geografia computacional e ferramentas que permitam compreender melhor
        padrões sociais e econômicos através da tecnologia.
      </p>

      <ul>
        <li>
          GitHub:{" "}
          <a
            href="https://github.com/MViniciusCoffe"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/MViniciusCoffe
          </a>
        </li>

        <li>
          LinkedIn:{" "}
          <a
            href="https://www.linkedin.com/in/devmarquinhos/"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.linkedin.com/in/devmarquinhos/
          </a>
        </li>

        <li>Portfólio: Em Criação...</li>
      </ul>

      {COLEGAS.map(({ nome, github, contribuicao }) => (
        <Fragment key={github}>
          <h3>{nome}</h3>
          <p>{contribuicao}</p>
          <ul>
            <li>
              GitHub:{" "}
              <a
                href={`https://github.com/${github}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                https://github.com/{github}
              </a>
            </li>
          </ul>
        </Fragment>
      ))}
    </>
  );
}
