"use client";

import { useActionState } from "react";
import styles from "../../styles/Paginas.module.css";
import { autenticar } from "../actions/auth";

export default function LoginForm({ destino }) {
  const [estado, acao, pendente] = useActionState(autenticar, null);

  return (
    <form action={acao} className={styles.formulario}>
      <input type="hidden" name="next" value={destino} />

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
          autoComplete="current-password"
          minLength={6}
          required
        />
      </label>

      {estado?.erro && (
        <p className={styles.erro} role="alert">
          {estado.erro}
        </p>
      )}
      {estado?.aviso && (
        <p className={styles.aviso} role="status">
          {estado.aviso}
        </p>
      )}

      <div className={styles.acoes}>
        <button
          type="submit"
          name="modo"
          value="entrar"
          className={styles.botao}
          disabled={pendente}
        >
          Entrar
        </button>
        <button
          type="submit"
          name="modo"
          value="cadastrar"
          className={styles.botaoSecundario}
          disabled={pendente}
        >
          Criar conta
        </button>
      </div>
    </form>
  );
}
