"use client";

import { useActionState, useState } from "react";
import styles from "../../styles/Paginas.module.css";
import { autenticar } from "../actions/auth";

const MODOS = {
  entrar: {
    aba: "Entrar",
    botao: "Entrar",
    pendente: "Entrando...",
    autoCompleteSenha: "current-password",
  },
  cadastrar: {
    aba: "Criar conta",
    botao: "Criar conta",
    pendente: "Criando conta...",
    autoCompleteSenha: "new-password",
  },
};

// Entrar e Criar conta são abas: cada modo tem um único botão de envio, para
// ficar claro o que o formulário vai fazer.
export default function LoginForm({ destino }) {
  const [modo, setModo] = useState("entrar");
  const [estado, acao, pendente] = useActionState(autenticar, null);
  const config = MODOS[modo];
  // A mensagem só vale para o modo em que foi gerada.
  const mensagem = estado?.modo === modo ? estado : null;

  return (
    <>
      <div className={styles.abas} role="tablist" aria-label="Acesso">
        {Object.entries(MODOS).map(([chave, { aba }]) => (
          <button
            key={chave}
            type="button"
            role="tab"
            aria-selected={modo === chave}
            className={modo === chave ? styles.abaAtiva : styles.aba}
            onClick={() => setModo(chave)}
            disabled={pendente}
          >
            {aba}
          </button>
        ))}
      </div>

      <form action={acao} className={styles.formulario}>
        <input type="hidden" name="next" value={destino} />
        <input type="hidden" name="modo" value={modo} />

        <label className={styles.campo}>
          E-mail
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            defaultValue={estado?.email}
          />
        </label>

        <label className={styles.campo}>
          Senha
          <input
            type="password"
            name="senha"
            autoComplete={config.autoCompleteSenha}
            minLength={6}
            required
            aria-describedby={modo === "cadastrar" ? "dica-senha" : undefined}
          />
          {modo === "cadastrar" && (
            <span id="dica-senha" className={styles.meta}>
              Mínimo de 6 caracteres.
            </span>
          )}
        </label>

        {mensagem?.erro && (
          <p className={styles.erro} role="alert">
            {mensagem.erro}
          </p>
        )}
        {mensagem?.aviso && (
          <p className={styles.aviso} role="status">
            {mensagem.aviso}
          </p>
        )}

        <div className={styles.acoes}>
          <button type="submit" className={styles.botao} disabled={pendente}>
            {pendente ? config.pendente : config.botao}
          </button>
        </div>
      </form>
    </>
  );
}
