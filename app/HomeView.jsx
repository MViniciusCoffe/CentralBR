"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BarraDeAnalises } from "../components/Analises/BarraDeAnalises";
import { CardEstado } from "../components/CardEstado/CardEstado";
import { LegendaIndicador } from "../components/LegendaIndicador/LegendaIndicador";
import { SettingsPanel } from "../components/SettingsPanel/SettingsPanel";
import { ZoomControl } from "../components/ZoomControl";
import { useMap } from "../context/MapContext";
import styles from "../styles/Home.module.css";

const Globe = dynamic(() => import("../components/Globe"), {
  ssr: false,
  loading: ({ error, retry }) => {
    if (error) {
      console.error("Falha ao carregar o globo", error);
      return (
        <div className={styles.mainLoader}>
          <p>Não foi possível carregar o mapa.</p>
          <pre>{error.message}</pre>
          <button type="button" onClick={retry}>
            Tentar novamente
          </button>
        </div>
      );
    }
    return <div className={styles.mainLoader}>Carregando mapa...</div>;
  },
});

// Valores de um indicador por UF no ano mais recente com dados. A API, sem
// "ano", devolve os registros de todos os anos; aqui fica só o mais recente.
// Lança um Error com a mensagem da API quando a resposta não é 2xx ou vazia.
async function buscarIndicador(slug) {
  const params = new URLSearchParams({ slug });
  const resposta = await fetch(`/api/indicadores?${params}`);
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(corpo.error ?? "Não foi possível consultar o indicador.");
  }
  const registros = corpo.registros ?? [];
  if (registros.length === 0) {
    throw new Error(`Sem dados de ${corpo.indicador?.nome ?? slug}.`);
  }
  const ano = Math.max(...registros.map((registro) => registro.ano));
  const valores = Object.fromEntries(
    registros
      .filter((registro) => registro.ano === ano)
      .map(({ uf, valor }) => [uf, valor]),
  );
  return { indicador: { ...corpo.indicador, ano }, valores };
}

export default function HomeView({ usuario, analise, erroAnalise }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [coords, setCoords] = useState(null);
  const [estadoSelecionado, setEstadoSelecionado] = useState(null);
  const { mapLevel, indicador, setIndicador, setAno } = useMap();
  // Indicador que pinta o globo: { indicador: {slug, nome, unidade, ano}, valores: {UF: número} }.
  const [dadosCor, setDadosCor] = useState(null);
  // Segundo indicador (opcional), que define a altura dos estados.
  const [dadosAltura, setDadosAltura] = useState(null);
  const [erroIndicador, setErroIndicador] = useState(null);
  // Só a busca mais recente pode atualizar o globo: uma resposta antiga que
  // chegue depois de uma nova é descartada.
  const ultimaBuscaRef = useRef(0);

  const buscarIndicadores = useCallback(
    async ({ slug, slugAltura }) => {
      const busca = ++ultimaBuscaRef.current;
      setErroIndicador(null);
      try {
        const [cor, altura] = await Promise.all([
          buscarIndicador(slug),
          slugAltura ? buscarIndicador(slugAltura) : null,
        ]);
        if (busca !== ultimaBuscaRef.current) return;
        setDadosCor(cor);
        setDadosAltura(altura);
        // O contexto guarda a seleção para a barra de análises salvá-la; o
        // ano salvo é o exibido, o mais recente do indicador.
        setIndicador(cor.indicador.slug);
        setAno(cor.indicador.ano);
      } catch (error) {
        if (busca !== ultimaBuscaRef.current) return;
        setErroIndicador(error.message);
      }
    },
    [setIndicador, setAno],
  );

  // Recebe o envio do formulário da aba Vista (<form action={...}>).
  async function handleAction(formData) {
    const slug = formData.get("indicador");
    if (!slug) {
      setErroIndicador("Escolha um indicador.");
      return;
    }
    await buscarIndicadores({
      slug,
      slugAltura: formData.get("altura") || null,
    });
  }

  // Uma análise aberta (/?analise=<id>) grava o indicador no contexto:
  // carrega-o se for diferente do que já está no globo. O ano salvo na
  // análise é ignorado: o globo sempre mostra o ano mais recente.
  // dadosCor fica de fora das dependências: a busca só deve disparar quando
  // o contexto muda, não quando a própria busca termina.
  // biome-ignore lint/correctness/useExhaustiveDependencies: ver acima.
  useEffect(() => {
    if (!indicador) return;
    if (dadosCor?.indicador.slug === indicador) return;
    buscarIndicadores({ slug: indicador, slugAltura: null });
  }, [indicador, buscarIndicadores]);

  function formatCoordToDegree(value, isLat) {
    const abs = Math.abs(value);
    const degrees = Math.floor(abs);
    const minutesFloat = (abs - degrees) * 60;
    const minutes = Math.floor(minutesFloat);
    const seconds = Math.floor((minutesFloat - minutes) * 60);
    const direction = isLat ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";

    return `${degrees}° ${minutes}' ${seconds}" ${direction}`;
  }

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <div className={styles.globoWrapper}>
          <Globe
            onCoordsChange={setCoords}
            onEstadoClick={setEstadoSelecionado}
            indicador={dadosCor?.indicador}
            valores={dadosCor?.valores}
            indicadorAltura={dadosAltura?.indicador}
            valoresAltura={dadosAltura?.valores}
          />
        </div>
        <div className={styles.windRose}>
          <Image
            src="/img/wind-rose.png"
            alt="Wind Rose"
            width={120}
            height={120}
            priority
            draggable="false"
          />
        </div>
      </main>

      <footer className={styles.footer}>
        <p>Dados públicos · Projeto de portfólio</p>
        <p>
          {coords
            ? `${formatCoordToDegree(coords.lat, true)} | ${formatCoordToDegree(coords.lng, false)}`
            : "Passe o mouse sobre o globo"}
        </p>
        <div className={styles.configIcon}>
          <Image
            src="/img/config-icon.png"
            alt="Configurações"
            width={50}
            height={50}
            priority
            draggable="false"
            onClick={() => setSettingsOpen(!settingsOpen)}
          />
        </div>
      </footer>

      <SettingsPanel
        open={settingsOpen}
        setOpen={setSettingsOpen}
        indicadorProps={{
          onAction: handleAction,
          erro: erroIndicador,
          indicadorAtual: dadosCor?.indicador,
          alturaAtual: dadosAltura?.indicador,
        }}
      />

      {/* Os valores são por UF: no nível de regiões o globo não é pintado. */}
      {mapLevel === "states" && dadosCor && (
        <LegendaIndicador
          indicador={dadosCor.indicador}
          valores={dadosCor.valores}
          indicadorAltura={dadosAltura?.indicador}
        />
      )}

      <ZoomControl />

      {/* No nível de regiões não há estado selecionado. */}
      <CardEstado
        estado={mapLevel === "states" ? estadoSelecionado : null}
        onFechar={() => setEstadoSelecionado(null)}
      />

      <BarraDeAnalises
        usuario={usuario}
        analise={analise}
        erroAnalise={erroAnalise}
      />
    </div>
  );
}
