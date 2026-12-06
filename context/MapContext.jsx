"use client";

import { createContext, useContext, useRef, useState } from "react";

const MapContext = createContext();

export function MapProvider({ children }) {
  const [mapLevel, setMapLevel] = useState("states");
  // Indicador (slug) e ano exibidos no mapa. Ficam nulos até o mapa
  // coroplético (#8) existir, mas já são salvos e restaurados nas análises.
  const [indicador, setIndicador] = useState(null);
  const [ano, setAno] = useState(null);
  // Instância do globo (react-globe.gl), para ler a câmera ao salvar.
  const globoRef = useRef(null);
  // Ponto de vista { lat, lng, altitude } que o globo deve assumir; o globo
  // o consome (volta a null) depois de aplicar.
  const [cameraAlvo, setCameraAlvo] = useState(null);

  return (
    <MapContext.Provider
      value={{
        mapLevel,
        setMapLevel,
        indicador,
        setIndicador,
        ano,
        setAno,
        globoRef,
        cameraAlvo,
        setCameraAlvo,
      }}
    >
      {children}
    </MapContext.Provider>
  );
}

export function useMap() {
  return useContext(MapContext);
}
