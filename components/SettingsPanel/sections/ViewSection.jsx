"use client";

import { useState } from "react";
import styles from "./Sections.module.css";

import IndicadorTab from "./viewTabs/IndicadorTab";
import MapTab from "./viewTabs/MapTab";
import StyleTab from "./viewTabs/StyleTab";

const TABS = [
  { id: "map", label: "Mapa" },
  { id: "indicador", label: "Indicador" },
  { id: "style", label: "Estilo" },
];

export default function ViewSection({ indicadorProps }) {
  const [tab, setTab] = useState("map");

  return (
    <>
      <div className={styles.lateralMenu}>
        <ul>
          {TABS.map(({ id, label }) => (
            <li key={id} className={tab === id ? styles.selected : ""}>
              <button
                type="button"
                className={styles.tabButton}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.menuContent}>
        {tab === "map" && <MapTab />}
        {tab === "indicador" && <IndicadorTab {...indicadorProps} />}
        {tab === "style" && <StyleTab />}
      </div>
    </>
  );
}
