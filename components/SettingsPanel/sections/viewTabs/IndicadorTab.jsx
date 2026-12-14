"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import styles from "./ViewTabs.module.css";

// Fica dentro do <form>: o useFormStatus só enxerga o formulário pai.
function BotaoBuscar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={styles.botao} disabled={pending}>
      {pending ? "Carregando..." : "Aplicar no globo"}
    </button>
  );
}

// Formulário da aba Vista › Indicador. Quem busca os dados é o HomeView
// (onAction); aqui só se escolhem os indicadores da cor e da altura. O ano
// não é escolhido: o globo mostra o mais recente de cada indicador.
export default function IndicadorTab({
  onAction,
  erro,
  indicadorAtual,
  alturaAtual,
}) {
  const [indicadores, setIndicadores] = useState([]);
  const [erroLista, setErroLista] = useState(null);
  // A seleção é controlada: sem estes estados, o React limparia os campos
  // depois do envio e o formulário não mostraria o que está no globo.
  const [slug, setSlug] = useState(indicadorAtual?.slug ?? "");
  const [slugAltura, setSlugAltura] = useState(alturaAtual?.slug ?? "");

  useEffect(() => {
    let ativo = true;
    fetch("/api/indicadores")
      .then(async (resposta) => {
        const corpo = await resposta.json();
        if (!resposta.ok) throw new Error(corpo.error);
        if (ativo) setIndicadores(corpo.indicadores);
      })
      .catch(() => {
        if (ativo) setErroLista("Não foi possível listar os indicadores.");
      });
    return () => {
      ativo = false;
    };
  }, []);

  // Enter envia o formulário a partir dos <select>, que não fazem isso
  // sozinhos (só campos de texto enviam com Enter).
  function enviarComEnter(event) {
    if (event.key === "Enter" && event.target.tagName === "SELECT") {
      event.preventDefault();
      event.currentTarget.requestSubmit();
    }
  }

  // Depois de uma action, o React chama form.reset() e o <select> nativo
  // volta à primeira opção, mesmo controlado. A seleção já está nos useState
  // acima, então o reset é cancelado. O listener é nativo porque o onReset
  // do React não é disparado nesse reset, feito pelo próprio React no commit.
  const formRef = useRef(null);
  useEffect(() => {
    const form = formRef.current;
    const cancelar = (event) => event.preventDefault();
    form.addEventListener("reset", cancelar);
    return () => form.removeEventListener("reset", cancelar);
  }, []);

  return (
    <>
      <h2>Indicador no Globo</h2>

      <form
        action={onAction}
        onKeyDown={enviarComEnter}
        ref={formRef}
        className={styles.formulario}
      >
        <label className={styles.campo}>
          Indicador (cor)
          <select
            name="indicador"
            required
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          >
            <option value="" disabled>
              {indicadores.length ? "Escolha..." : "Carregando..."}
            </option>
            {indicadores.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.nome}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.campo}>
          Altura dos estados (opcional)
          <select
            name="altura"
            value={slugAltura}
            onChange={(event) => setSlugAltura(event.target.value)}
          >
            <option value="">Nenhum</option>
            {indicadores.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.nome}
              </option>
            ))}
          </select>
        </label>

        <BotaoBuscar />

        {(erro || erroLista) && (
          <p className={styles.erro} role="alert">
            {erro ?? erroLista}
          </p>
        )}
      </form>
    </>
  );
}
