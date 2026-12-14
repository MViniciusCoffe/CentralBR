"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./Cabecalho.module.css";
import { useUsuario } from "./useUsuario";

const LINKS = [
  { href: "/", rotulo: "Globo" },
  { href: "/estados", rotulo: "Estados" },
  { href: "/sobre", rotulo: "Sobre" },
];

// Distância do topo (px) que faz a barra aparecer no globo.
const ZONA_DO_TOPO = 16;
// Tempo (ms) até a barra recolher depois que o mouse sai dela.
const ATRASO_PARA_RECOLHER = 1200;

function linkAtivo(pathname, href) {
  if (href === "/") return pathname === "/";
  // A página de um estado (/estado/RN) faz parte da seção Estados.
  if (href === "/estados") return /^\/estados?(\/|$)/.test(pathname);
  return pathname.startsWith(href);
}

// Cabeçalho comum a todas as páginas (issue #2). Na tela do globo ele fica
// recolhido para não cobrir o mapa: aparece com o mouse no topo, com o foco do
// teclado ou pelo botão "Menu". Nas demais páginas fica sempre visível.
export function Cabecalho() {
  const pathname = usePathname();
  const recolhivel = pathname === "/";
  const [aberto, setAberto] = useState(true);
  const timer = useRef(null);
  const { usuario, sair } = useUsuario();
  const cabecalho = useRef(null);

  // Ao trocar de página: fixo fora do globo; no globo, aparece e recolhe
  // depois de um tempo, para quem chega saber que o menu existe.
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = null;
    setAberto(true);
    if (recolhivel) {
      timer.current = setTimeout(() => {
        timer.current = null;
        setAberto(false);
      }, 2500);
    }
    return () => clearTimeout(timer.current);
  }, [recolhivel]);

  // No globo: o mouse no topo da tela ou o foco do teclado dentro da barra a
  // abrem; saindo dela, a barra recolhe depois de um instante.
  useEffect(() => {
    if (!recolhivel) return;

    function mostrar() {
      clearTimeout(timer.current);
      timer.current = null;
      setAberto(true);
    }
    // Não reinicia a contagem já em curso: com o mouse sempre em movimento
    // sobre o globo, a barra ainda recolhe.
    function recolherDepois() {
      if (timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        setAberto(false);
      }, ATRASO_PARA_RECOLHER);
    }
    function dentroDaBarra(alvo) {
      return alvo instanceof Node && cabecalho.current?.contains(alvo);
    }

    function aoMover(evento) {
      if (evento.clientY <= ZONA_DO_TOPO || dentroDaBarra(evento.target)) {
        mostrar();
      } else if (!dentroDaBarra(document.activeElement)) {
        recolherDepois();
      }
    }
    function aoFocar(evento) {
      if (dentroDaBarra(evento.target)) mostrar();
      else recolherDepois();
    }

    window.addEventListener("mousemove", aoMover);
    window.addEventListener("focusin", aoFocar);
    return () => {
      window.removeEventListener("mousemove", aoMover);
      window.removeEventListener("focusin", aoFocar);
    };
  }, [recolhivel]);

  function abrirPelaAlca() {
    clearTimeout(timer.current);
    timer.current = null;
    setAberto(true);
  }

  // Informa às sobreposições (zoom, rosa dos ventos, painel) quanto espaço a
  // barra ocupa no topo, para elas descerem junto.
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.cabecalho = aberto ? "aberto" : "recolhido";
    return () => {
      delete raiz.dataset.cabecalho;
    };
  }, [aberto]);

  const destinoDoLogin =
    pathname === "/login" ? "/minhas-analises" : pathname || "/";

  return (
    <>
      <header
        ref={cabecalho}
        className={`${styles.cabecalho} ${aberto ? "" : styles.recolhido}`}
      >
        <Link href="/" className={styles.marca}>
          CentralBR
        </Link>

        <nav aria-label="Principal" className={styles.navegacao}>
          {LINKS.map(({ href, rotulo }) => (
            <Link
              key={href}
              href={href}
              className={styles.link}
              aria-current={linkAtivo(pathname, href) ? "page" : undefined}
            >
              {rotulo}
            </Link>
          ))}
        </nav>

        <div className={styles.conta}>
          {usuario === undefined ? null : usuario ? (
            <>
              <Link
                href="/minhas-analises"
                className={styles.link}
                aria-current={
                  linkAtivo(pathname, "/minhas-analises") ? "page" : undefined
                }
              >
                <span className={styles.rotuloLongo}>Minhas análises</span>
                <span className={styles.rotuloCurto}>Análises</span>
              </Link>
              <span className={styles.email} title={usuario.email}>
                {usuario.email}
              </span>
              <button type="button" className={styles.botao} onClick={sair}>
                Sair
              </button>
            </>
          ) : (
            <Link
              href={`/login?next=${encodeURIComponent(destinoDoLogin)}`}
              className={styles.botao}
            >
              Entrar
            </Link>
          )}
        </div>
      </header>

      {recolhivel && !aberto && (
        <button
          type="button"
          className={styles.alca}
          onClick={abrirPelaAlca}
          aria-label="Mostrar menu"
        >
          ☰ Menu
        </button>
      )}
    </>
  );
}
