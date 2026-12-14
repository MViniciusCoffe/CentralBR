"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { DESCRICAO_MAX, NOME_DO_NIVEL, TITULO_MAX } from "../../lib/analises";
import styles from "../../styles/Paginas.module.css";
import { atualizarAnalise, excluirAnalise } from "../actions/analises";

export default function AnaliseItem({ analise }) {
  const [editando, setEditando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [erroExclusao, setErroExclusao] = useState(null);
  const [excluindo, iniciarExclusao] = useTransition();

  function excluir() {
    setErroExclusao(null);
    iniciarExclusao(async () => {
      const resultado = await excluirAnalise(analise.id);
      if (!resultado.ok) {
        setErroExclusao(resultado.erro);
        setConfirmandoExclusao(false);
      }
      // Em caso de sucesso, o revalidatePath atualiza a lista sozinho.
    });
  }

  if (editando) {
    return (
      <div className={styles.cartao}>
        <FormularioEdicao analise={analise} onFim={() => setEditando(false)} />
      </div>
    );
  }

  return (
    <article className={styles.cartao}>
      <div className={styles.cabecalho}>
        <h2>{analise.titulo}</h2>
        <span className={styles.selo}>
          {analise.publica ? "Pública" : "Privada"}
        </span>
      </div>

      {analise.descricao && (
        <p className={styles.descricao}>{analise.descricao}</p>
      )}

      <p className={styles.meta}>
        {NOME_DO_NIVEL[analise.nivel] ?? analise.nivel}
        {analise.indicador_x && ` · ${analise.indicador_x}`}
        {analise.ano && ` · ${analise.ano}`} · criada em {analise.criadaEm}
        {analise.editada && " (editada)"}
      </p>

      {erroExclusao && (
        <p className={styles.erro} role="alert">
          {erroExclusao}
        </p>
      )}

      {confirmandoExclusao ? (
        <div className={styles.acoes}>
          <span>Excluir “{analise.titulo}”? Isso não pode ser desfeito.</span>
          <button
            type="button"
            className={styles.botaoPerigo}
            onClick={excluir}
            disabled={excluindo}
          >
            {excluindo ? "Excluindo..." : "Sim, excluir"}
          </button>
          <button
            type="button"
            className={styles.botaoSecundario}
            onClick={() => setConfirmandoExclusao(false)}
            disabled={excluindo}
          >
            Cancelar
          </button>
        </div>
      ) : (
        <div className={styles.acoes}>
          <Link href={`/?analise=${analise.id}`} className={styles.botao}>
            Abrir no globo
          </Link>
          <button
            type="button"
            className={styles.botaoSecundario}
            onClick={() => setEditando(true)}
          >
            Editar
          </button>
          <button
            type="button"
            className={styles.botaoSecundario}
            onClick={() => setConfirmandoExclusao(true)}
          >
            Excluir
          </button>
        </div>
      )}
    </article>
  );
}

function FormularioEdicao({ analise, onFim }) {
  const [estado, acao, pendente] = useActionState(
    async (_anterior, formData) => {
      const resultado = await atualizarAnalise(analise.id, formData);
      if (resultado.ok) onFim();
      // O React limpa o formulário após o envio; sem isto, um erro do
      // servidor faria os campos voltarem aos valores antigos.
      return { ...resultado, valores: Object.fromEntries(formData) };
    },
    null,
  );
  const valores = estado?.valores ?? {
    titulo: analise.titulo,
    descricao: analise.descricao ?? "",
    publica: analise.publica ? "on" : undefined,
  };

  return (
    <form action={acao} className={styles.formulario}>
      <label className={styles.campo}>
        Título
        <input
          name="titulo"
          required
          maxLength={TITULO_MAX}
          defaultValue={valores.titulo}
        />
        {estado?.erros?.titulo && (
          <span className={styles.erro}>{estado.erros.titulo}</span>
        )}
      </label>

      <label className={styles.campo}>
        Descrição
        <textarea
          name="descricao"
          maxLength={DESCRICAO_MAX}
          defaultValue={valores.descricao}
        />
        {estado?.erros?.descricao && (
          <span className={styles.erro}>{estado.erros.descricao}</span>
        )}
      </label>

      <label className={styles.campoMarcado}>
        <input
          type="checkbox"
          name="publica"
          defaultChecked={valores.publica === "on"}
        />
        Pública (qualquer pessoa com o link pode ver)
      </label>

      {estado?.erro && (
        <p className={styles.erro} role="alert">
          {estado.erro}
        </p>
      )}

      <div className={styles.acoes}>
        <button type="submit" className={styles.botao} disabled={pendente}>
          {pendente ? "Salvando..." : "Salvar alterações"}
        </button>
        <button
          type="button"
          className={styles.botaoSecundario}
          onClick={onFim}
          disabled={pendente}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
