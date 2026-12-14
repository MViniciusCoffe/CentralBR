"use client";

import { useMap } from "../context/MapContext";
import styles from "./ZoomControl.module.css";

// Cada clique aproxima ou afasta a câmera em 30%, dentro destes limites de
// altitude (em raios do globo): perto o bastante para ver os estados
// pequenos, longe o bastante para ver o globo inteiro.
const PASSO = 0.7;
const ALTITUDE_MIN = 0.25;
const ALTITUDE_MAX = 4;
const DURACAO_MS = 400;

export function ZoomControl() {
  const { globoRef } = useMap();

  function zoom(fator) {
    const globo = globoRef.current;
    if (!globo) return; // O globo ainda está carregando.
    const { lat, lng, altitude } = globo.pointOfView();
    const nova = Math.min(
      ALTITUDE_MAX,
      Math.max(ALTITUDE_MIN, altitude * fator),
    );
    globo.pointOfView({ lat, lng, altitude: nova }, DURACAO_MS);
  }

  return (
    <div className={styles.zoomControl}>
      <button
        type="button"
        onClick={() => zoom(PASSO)}
        aria-label="Aproximar"
        title="Aproximar"
      >
        +
      </button>
      <button
        type="button"
        onClick={() => zoom(1 / PASSO)}
        aria-label="Afastar"
        title="Afastar"
      >
        -
      </button>
    </div>
  );
}
