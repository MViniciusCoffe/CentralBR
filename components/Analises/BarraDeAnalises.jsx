"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { criarAnalise } from "../../app/actions/analises";
import { useMap } from "../../context/MapContext";
import {
  cameraDaAnalise,
  DESCRICAO_MAX,
  nivelParaGlobo,
  TITULO_MAX,
} from "../../lib/analises";
import styles from "./BarraDeAnalises.module.css";

// Barra no topo do globo: salvar a configuração atual como análise (só para
// quem está logado) e mostrar a análise aberta por /?analise=<id>.
export function BarraDeAnalises({ usuario, analise, erroAnalise }) {
  const { setMapLevel, setIndicador, setAno, setCameraAlvo } = useMap();
  const [formAberto, setFormAberto] = useState(false);
  const [cartaoFechado, setCartaoFechado] = useState(false);
  const analiseAplicadaRef = useRef(null);

  // Aplica a configuração da análise aberta ao globo, uma vez por análise.
  // O servidor reenvia `analise` como objeto novo a cada revalidação (ex.:
  // depois de salvar), e reaplicar desfaria as mudanças feitas pelo usuário.
  useEffect(() => {
    if (!analise || analiseAplicadaRef.current === analise.id) return;
    analiseAplicadaRef.current = analise.id;
    setMapLevel(nivelParaGlobo(analise.nivel));
    setIndicador(analise.indicador_x);
    setAno(analise.ano);
    const camera = cameraDaAnalise(analise);
    if (camera) setCameraAlvo(camera);
    setCartaoFechado(false);
  }, [analise, setMapLevel, setIndicador, setAno, setCameraAlvo]);

  return (
    <div className={styles.barra}>
      <div className={styles.acoes}>
        {usuario ? (
          <>
            <button
              type="button"
              className={styles.botao}
              onClick={() => setFormAberto(!formAberto)}
              aria-expanded={formAberto}
            >
              Salvar análise
            </button>
            <Link href="/minhas-analises" className={styles.botaoSecundario}>
              Minhas análises
            </Link>
          </>
        ) : (
          <Link
            href="/login?next=/minhas-analises"
            className={styles.botaoSecundario}
          >
            Entrar para salvar análises
          </Link>
        )}
      </div>

      {usuario && formAberto && (
        <FormularioNovaAnalise onSalva={() => setFormAberto(false)} />
      )}

      {!cartaoFechado && analise && (
        <section className={styles.cartao} aria-label="Análise aberta">
          <div className={styles.cartaoTopo}>
            <h2>{analise.titulo}</h2>
            <FecharCartao onClick={() => setCartaoFechado(true)} />
          </div>
          {analise.descricao && (
            <p className={styles.descricao}>{analise.descricao}</p>
          )}
        </section>
      )}

      {!cartaoFechado && erroAnalise && (
        <section className={styles.cartao} role="alert">
          <div className={styles.cartaoTopo}>
            <p className={styles.erro}>{erroAnalise}</p>
            <FecharCartao onClick={() => setCartaoFechado(true)} />
          </div>
        </section>
      )}
    </div>
  );
}

function FecharCartao({ onClick }) {
  return (
    <button
      type="button"
      className={styles.fechar}
      onClick={onClick}
      aria-label="Fechar"
    >
      ×
    </button>
  );
}

// Leva a longitude para [-180, 180], o intervalo aceito pelo banco.
function normalizarLng(lng) {
  return ((((lng + 180) % 360) + 360) % 360) - 180;
}

function FormularioNovaAnalise({ onSalva }) {
  const { mapLevel, indicador, ano, globoRef } = useMap();
  const [salva, setSalva] = useState(null);
  const [estado, acao, pendente] = useActionState(
    async (_anterior, formData) => {
      // A câmera muda o tempo todo (rotação, zoom): lida só no envio.
      const camera = globoRef.current?.pointOfView();
      if (camera) {
        formData.set("camera_lat", camera.lat.toFixed(5));
        formData.set("camera_lng", normalizarLng(camera.lng).toFixed(5));
        formData.set("camera_altitude", camera.altitude.toFixed(4));
      }
      const resultado = await criarAnalise(formData);
      if (resultado.ok) setSalva(resultado.id);
      // O React limpa o formulário após o envio; devolver o que foi digitado
      // evita que um erro do servidor apague o texto do usuário.
      return { ...resultado, valores: Object.fromEntries(formData) };
    },
    null,
  );

  if (salva) {
    return (
      <div className={styles.cartao} role="status">
        <div className={styles.cartaoTopo}>
          <p className={styles.sucesso}>Análise salva.</p>
          <FecharCartao onClick={onSalva} />
        </div>
        <Link href="/minhas-analises" className={styles.link}>
          Ver minhas análises
        </Link>
      </div>
    );
  }

  return (
    <form action={acao} className={styles.cartao}>
      {/* Configuração atual do globo, lida do contexto no momento do envio. */}
      <input type="hidden" name="nivel" value={mapLevel} />
      <input type="hidden" name="indicador" value={indicador ?? ""} />
      <input type="hidden" name="ano" value={ano ?? ""} />

      <label className={styles.campo}>
        Título
        <input
          name="titulo"
          required
          maxLength={TITULO_MAX}
          defaultValue={estado?.valores?.titulo}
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
          defaultValue={estado?.valores?.descricao}
        />
        {estado?.erros?.descricao && (
          <span className={styles.erro}>{estado.erros.descricao}</span>
        )}
      </label>

      <label className={styles.campoMarcado}>
        <input
          type="checkbox"
          name="publica"
          defaultChecked={estado?.valores?.publica === "on"}
        />
        Pública (qualquer pessoa com o link pode ver)
      </label>

      {estado?.erros?.camera && (
        <p className={styles.erro}>{estado.erros.camera}</p>
      )}

      {estado?.erro && (
        <p className={styles.erro} role="alert">
          {estado.erro}
        </p>
      )}

      <button type="submit" className={styles.botao} disabled={pendente}>
        {pendente ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
