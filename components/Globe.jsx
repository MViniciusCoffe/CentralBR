"use client";

import { color } from "d3-color";
import { geoArea, geoCentroid } from "d3-geo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe from "react-globe.gl";
import * as THREE from "three";
import { feature } from "topojson-client";
import { useMap } from "../context/MapContext";
import {
  ALTITUDE_BASE,
  criarEscalaAltitude,
  criarEscalaCor,
  formatarValor,
} from "../lib/escalaIndicador";

function escaparHtml(texto) {
  return String(texto).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

// Nome do polígono: estados e países usam "name"; regiões, "NM_REGIA".
function nomeDoPoligono(d) {
  return d.properties.name ?? d.properties.NM_REGIA ?? "";
}

// Parede dos polígonos sem valor (países, regiões, estados sem indicador).
const COR_PAREDE_PADRAO = "rgba(0,0,0,0.05)";

// Valor de um indicador para o polígono, ou undefined se não for estado
// (países e regiões não têm "sigla").
function valorDe(d, mapa) {
  return d.properties.isBrazilState ? mapa?.[d.properties.sigla] : undefined;
}

export default function MyGlobe({
  onCoordsChange,
  onEstadoClick,
  indicador,
  valores,
  indicadorAltura,
  valoresAltura,
}) {
  const { mapLevel, globoRef, cameraAlvo, setCameraAlvo } = useMap();
  const globeRef = useRef();
  const hoveredRef = useRef(null);
  const prevHoveredRef = useRef(null);
  const worldDataRef = useRef(null);
  const frameRef = useRef(null);
  const [, setRenderTrigger] = useState(0);
  const [worldFeatures, setWorldFeatures] = useState([]);
  const [brazilFeatures, setBrazilFeatures] = useState([]);

  const escalaCor = useMemo(() => criarEscalaCor(valores), [valores]);
  const escalaAltitude = useMemo(
    () => criarEscalaAltitude(valoresAltura),
    [valoresAltura],
  );

  const getPolygonCapColor = (d) => {
    const hovered = d === hoveredRef.current;
    const valor = valorDe(d, valores);
    if (escalaCor && valor !== undefined) {
      const cor = color(escalaCor(valor));
      return (hovered ? cor.brighter(0.7) : cor).formatRgb();
    }
    return hovered ? d.properties.hoverColor : d.properties.baseColor;
  };

  // A tampa fica acima do globo (ALTITUDE_BASE, ou mais com o indicador de
  // altura). Com paredes quase transparentes, ela parecia uma cópia do estado
  // flutuando sobre o contorno do Brasil na textura. Paredes da cor do estado
  // (um pouco mais escuras) ligam a tampa à superfície: um bloco só.
  const getPolygonSideColor = useCallback(
    (d) => {
      const valor = valorDe(d, valores);
      return escalaCor && valor !== undefined
        ? color(escalaCor(valor)).darker(0.7).formatRgb()
        : COR_PAREDE_PADRAO;
    },
    [escalaCor, valores],
  );

  // Estáveis entre renders (o hover re-renderiza o globo a cada movimento):
  // só mudam quando chegam outros valores, evitando refazer a geometria.
  const getPolygonAltitude = useCallback(
    (d) => {
      const valor = valorDe(d, valoresAltura);
      return escalaAltitude && valor !== undefined
        ? escalaAltitude(valor)
        : ALTITUDE_BASE;
    },
    [escalaAltitude, valoresAltura],
  );

  const getPolygonLabel = useCallback(
    (d) => {
      const linhas = [`<b>${escaparHtml(nomeDoPoligono(d))}</b>`];
      for (const [info, mapa] of [
        [indicador, valores],
        [indicadorAltura, valoresAltura],
      ]) {
        const valor = valorDe(d, mapa);
        if (info && valor !== undefined) {
          linhas.push(
            `${escaparHtml(info.nome)} (${info.ano}): ${escaparHtml(formatarValor(valor, info.unidade))}`,
          );
        }
      }
      return `<div style="background:rgba(10,10,30,.85);padding:4px 8px;border-radius:4px;font-size:13px">${linhas.join("<br>")}</div>`;
    },
    [indicador, valores, indicadorAltura, valoresAltura],
  );

  const path =
    mapLevel === "regions"
      ? "/data/brazil_regions.json"
      : "/data/brazil_states.json";

  const polygons = useMemo(() => {
    return [...worldFeatures, ...brazilFeatures];
  }, [worldFeatures, brazilFeatures]);

  useEffect(() => {
    async function loadData() {
      try {
        if (!worldDataRef.current) {
          const worldRes = await fetch("/data/world.json");
          worldDataRef.current = await worldRes.json();
        }

        const brazilRes = await fetch(path);
        const brazilData = await brazilRes.json();

        const worldData = worldDataRef.current;

        let brazilFeatures;

        if (brazilData.type === "Topology") {
          const brazilGeo = feature(
            brazilData,
            brazilData.objects[Object.keys(brazilData.objects)[0]],
          );
          brazilFeatures = brazilGeo.features;
        } else {
          brazilFeatures = brazilData.features;
        }

        brazilFeatures = brazilFeatures.map((feat) => ({
          ...feat,
          properties: {
            ...feat.properties,
            isBrazilState: true,
            baseColor: "rgba(255,215,0,0.4)",
            hoverColor: "rgba(255,215,0,0.9)",
            strokeColor: "#ffffff",
            strokeWidth: 1.2,
          },
        }));

        const worldWithoutBrazil = worldData.features
          .filter((feat) => feat.properties.name !== "Brazil")
          .map((feat) => ({
            ...feat,
            properties: {
              ...feat.properties,
              baseColor: "rgba(0,0,0,0)",
              hoverColor: "rgba(255,255,255,0.05)",
              strokeColor: "#555555",
              strokeWidth: 0.3,
            },
          }));

        setWorldFeatures(worldWithoutBrazil);
        setBrazilFeatures(brazilFeatures);
      } catch (error) {
        console.error("Erro ao carregar os dados", error);
      }
    }

    loadData();
  }, [path]);

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.pointOfView({ lat: -10, lng: -55, altitude: 2 }, 2000);
    }
  }, []);

  // Expõe o globo no contexto para a barra de análises ler a câmera ao salvar.
  useEffect(() => {
    globoRef.current = globeRef.current;
    return () => {
      globoRef.current = null;
    };
  }, [globoRef]);

  // Leva a câmera ao ponto de vista de uma análise aberta e para a rotação,
  // senão o globo sairia do enquadramento salvo. Declarado depois da vista
  // inicial: se os dois rodarem juntos, esta animação é a última e prevalece.
  useEffect(() => {
    if (!cameraAlvo || !globeRef.current) return;
    globeRef.current.controls().autoRotate = false;
    globeRef.current.pointOfView(cameraAlvo, 2000);
    setCameraAlvo(null);
  }, [cameraAlvo, setCameraAlvo]);

  useEffect(() => {
    if (!globeRef.current || typeof onCoordsChange !== "function") return;

    const renderer = globeRef.current.renderer();
    if (!renderer) return;

    const canvas = renderer.domElement;
    const camera = globeRef.current.camera();
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const globeSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 100);

    const intersectionPoint = new THREE.Vector3();

    const handleMouseMove = (event) => {
      if (frameRef.current) return;

      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;

        const rect = canvas.getBoundingClientRect();

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const hit = raycaster.ray.intersectSphere(
          globeSphere,
          intersectionPoint,
        );

        if (!hit) {
          onCoordsChange(null);
          return;
        }

        const radius = globeSphere.radius;
        const lat = Math.asin(intersectionPoint.y / radius) * (180 / Math.PI);
        const lng =
          Math.atan2(intersectionPoint.x, intersectionPoint.z) *
          (180 / Math.PI);

        onCoordsChange({ lat, lng });
      });
    };

    const handleMouseLeave = () => {
      onCoordsChange(null);
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [onCoordsChange]);

  return (
    <Globe
      ref={globeRef}
      autoRotate={true}
      autoRotateSpeed={0.5}
      polygonsData={polygons}
      polygonsTransitionDuration={200}
      globeImageUrl="/img/earth-blue-marble.jpg"
      bumpImageUrl="/img/earth-topology.png"
      onPolygonHover={(d) => {
        prevHoveredRef.current = hoveredRef.current;
        hoveredRef.current = d;
        setRenderTrigger((v) => v + 1);
      }}
      polygonCapColor={getPolygonCapColor}
      polygonLabel={getPolygonLabel}
      polygonSideColor={getPolygonSideColor}
      polygonStrokeColor={(d) => d.properties.strokeColor}
      polygonStrokeWidth={(d) => d.properties.strokeWidth}
      polygonAltitude={getPolygonAltitude}
      // 10° em vez do padrão 5°: corta ~60% do custo de montar os polígonos.
      // Acima disso a tampa vira plana e afunda no globo em estados grandes.
      polygonCapCurvatureResolution={10}
      onPolygonClick={(d) => {
        if (!d) return;

        // Só estados do Brasil têm sigla; regiões e países fecham o card.
        const { sigla, name } = d.properties;
        onEstadoClick?.(
          d.properties.isBrazilState && sigla
            ? { uf: sigla, nome: name }
            : null,
        );

        const [lng, lat] = geoCentroid(d);
        const area = geoArea(d);

        const altitude = d.properties.isBrazilState
          ? 0.1 + Math.sqrt(area) * 2
          : 1.2 + Math.sqrt(area) * 2;

        globeRef.current.controls().autoRotate = false;
        globeRef.current.pointOfView(
          {
            lat,
            lng,
            altitude,
          },
          1500,
        );

        if (!lat || !lng) return;
      }}
    />
  );
}
