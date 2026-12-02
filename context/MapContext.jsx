"use client";

import { createContext, useContext, useState } from "react";

const MapContext = createContext();

export function MapProvider({ children }) {
  const [mapLevel, setMapLevel] = useState("states");
  // Indicador (slug) e ano exibidos no mapa. Ficam nulos até o mapa
  // coroplético (#8) existir, mas já são salvos e restaurados nas análises.
  const [indicador, setIndicador] = useState(null);
  const [ano, setAno] = useState(null);

  return (
    <MapContext.Provider
      value={{ mapLevel, setMapLevel, indicador, setIndicador, ano, setAno }}
    >
      {children}
    </MapContext.Provider>
  );
}

export function useMap() {
  return useContext(MapContext);
}
