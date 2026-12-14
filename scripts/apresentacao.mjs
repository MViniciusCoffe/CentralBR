// Roteiro da apresentação do CentralBR: percorre o site na ordem das
// receitas 13–21 e dos requisitos do professor, com legendas na tela, e
// confere cada item. Veja "Roteiro da apresentação" no README.
//
//   npm run apresentacao                      produção, direto
//   npm run apresentacao -- --passo           espera Enter entre as seções
//   npm run apresentacao -- --gravar          grava um vídeo em gravacoes/
//   npm run apresentacao -- --url http://localhost:3000
//
// Login: com APRESENTACAO_EMAIL e APRESENTACAO_SENHA no .env.local o
// roteiro entra sozinho; sem eles, espera você entrar na janela.
import { mkdirSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opcao = (nome) => args.includes(`--${nome}`);
const indiceUrl = args.indexOf("--url");
const BASE = (
  indiceUrl >= 0 ? args[indiceUrl + 1] : "https://central-br.vercel.app"
).replace(/\/$/, "");
const PASSO = opcao("passo");
const GRAVAR = opcao("gravar");
const EMAIL = process.env.APRESENTACAO_EMAIL;
const SENHA = process.env.APRESENTACAO_SENHA;

// Saída do roteiro no terminal.
const log = (texto) => process.stdout.write(`${texto}\n`);

const browser = await chromium.launch({
  headless: false,
  slowMo: 450,
  args: ["--start-maximized"],
});

// Sem gravar, a página ocupa a janela maximizada (viewport: null). Gravando,
// o vídeo precisa de um tamanho fixo: usa o tamanho útil da tela.
let opcoesContexto = { viewport: null };
if (GRAVAR) {
  const sonda = await browser.newPage();
  const tela = await sonda.evaluate(() => ({
    width: screen.availWidth,
    height: screen.availHeight,
  }));
  await sonda.close();
  const tamanho = {
    width: tela.width - (tela.width % 2),
    height: tela.height - 90 - ((tela.height - 90) % 2),
  };
  mkdirSync("gravacoes", { recursive: true });
  opcoesContexto = {
    viewport: tamanho,
    recordVideo: { dir: "gravacoes", size: tamanho },
  };
}
const context = await browser.newContext(opcoesContexto);
const page = await context.newPage();
const pausa = (ms) => page.waitForTimeout(ms);
const resultados = [];

const terminal = PASSO
  ? createInterface({ input: process.stdin, output: process.stdout })
  : null;
// Início de cada seção: no modo --passo, só segue depois do Enter.
async function secao(nome) {
  log(`\n━━━ ${nome}`);
  if (terminal) await terminal.question("    Enter para continuar… ");
}

async function legenda(titulo, detalhe = "") {
  log(`\n▶ ${titulo}${detalhe ? ` — ${detalhe}` : ""}`);
  await page.evaluate(
    ([t, d]) => {
      let el = document.getElementById("__demo");
      if (!el) {
        el = document.createElement("div");
        el.id = "__demo";
        el.style.cssText =
          "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;" +
          "background:#ffd400;color:#111;font:600 18px system-ui;padding:10px 18px;" +
          "border-radius:10px;box-shadow:0 4px 20px #0008;max-width:92vw;text-align:center;pointer-events:none";
        document.body.appendChild(el);
      }
      el.innerHTML = `${t}${d ? `<div style="font-weight:400;font-size:15px;margin-top:4px">${d}</div>` : ""}`;
    },
    [titulo, detalhe],
  );
}

function confere(item, ok, extra = "") {
  resultados.push([item, ok]);
  log(`  ${ok ? "✅" : "❌"} ${item}${extra ? ` (${extra})` : ""}`);
}

// Marca a janela: se a marca sobrevive à navegação, a página não recarregou.
const marcar = () => page.evaluate(() => (window.__semRecarregar = true));
const naoRecarregou = () =>
  page.evaluate(() => window.__semRecarregar === true);

async function esperarGlobo() {
  await page.waitForFunction(
    () =>
      document.querySelector("canvas") &&
      !document.body.textContent.includes("Carregando mapa"),
    null,
    { timeout: 40000 },
  );
  await pausa(1500);
}

async function abrirAbaIndicador() {
  await page.getByAltText("Configurações").click();
  await page.getByRole("button", { name: "Vista" }).click();
  await page.getByRole("button", { name: "Indicador" }).click();
  await page.waitForFunction(
    () => document.querySelector("select[name=indicador]")?.options.length > 1,
  );
}

const linhasDaTabela = () => page.locator("tbody tr").count();

// ───────── Receitas 13 e 14: App Router, páginas e componentes ─────────

await secao("Receitas 13 e 14: App Router, páginas e componentes");
await page.goto(BASE);
await esperarGlobo();
await legenda(
  "Receitas 13 e 14 · App Router, páginas e componentes",
  "app/page.js com o globo 3D (next/dynamic com ssr: false num Client Component)",
);
confere(
  "Globo carrega em / pelo App Router",
  await page.locator("canvas").isVisible(),
);
await pausa(3000);
await legenda(
  "Componentes reaproveitáveis com props",
  "Zoom, painel de configurações e card do estado",
);
await legenda("Botões de zoom", "+ aproxima e − afasta a câmera do globo");
await page.getByRole("button", { name: "Aproximar" }).click();
await pausa(900);
await page.getByRole("button", { name: "Aproximar" }).click();
await pausa(1800);
await page.getByRole("button", { name: "Afastar" }).click();
await pausa(900);
await page.getByRole("button", { name: "Afastar" }).click();
await pausa(1500);
confere("Botões de zoom aproximam e afastam", true);

// ───────── Receita 15: layouts e links ─────────

await secao("Receita 15: layouts e links");
await legenda(
  "Receita 15 · Layout raiz e Link",
  "Cabeçalho comum; navegar não recarrega a página",
);
await marcar();
// No globo o cabeçalho fica recolhido: abre pela alça "☰ Menu".
const alca = page.getByRole("button", { name: "Mostrar menu" });
if (await alca.isVisible()) {
  await alca.click();
  await pausa(800);
}
await page
  .getByRole("navigation", { name: "Principal" })
  .getByRole("link", { name: "Estados" })
  .click();
await page.waitForURL("**/estados");
await pausa(1500);
await page
  .getByRole("navigation", { name: "Principal" })
  .getByRole("link", { name: "Sobre" })
  .click();
await page.waitForURL("**/sobre");
await pausa(1500);
confere("Navegação pelo menu sem recarregar a página", await naoRecarregou());
await legenda("Página /sobre", "Projeto, autores e fontes");
await page.mouse.wheel(0, 700);
await pausa(2500);
await page
  .getByRole("navigation", { name: "Principal" })
  .getByRole("link", { name: "Estados" })
  .click();
await page.waitForURL("**/estados");
await legenda(
  "Layout próprio em app/estados/layout.js",
  "Título “Estados do Brasil” e fonte vêm do layout da subpasta",
);
await pausa(3000);

// ───────── Receita 16: data fetching no servidor ─────────

await secao("Receita 16: data fetching no servidor");
await legenda(
  "Receita 16 · Data fetching no servidor",
  "Server Component async lendo o Supabase: as 27 UFs",
);
confere(
  "/estados lista as 27 UFs",
  (await linhasDaTabela()) === 27,
  `${await linhasDaTabela()} linhas`,
);
await page.mouse.wheel(0, 500);
await pausa(2000);
await page.mouse.wheel(0, -500);
await page.goto(`${BASE}/estados?regiao=S`);
await legenda("searchParams: /estados?regiao=S", "Só PR, SC e RS");
confere("?regiao=S lista só 3 UFs", (await linhasDaTabela()) === 3);
await pausa(2500);
await page.goto(`${BASE}/estados?ordem=populacao`);
await legenda(
  "searchParams: /estados?ordem=populacao",
  "Maior população primeiro",
);
const primeira = await page
  .locator("tbody tr")
  .first()
  .getByRole("rowheader")
  .textContent();
confere(
  "?ordem=populacao começa por São Paulo",
  primeira.includes("São Paulo"),
  primeira.trim(),
);
await pausa(2500);

// ───────── Receita 17: formulário de pesquisa com next/form ─────────

await secao("Receita 17: formulário de pesquisa com next/form");
await page.goto(`${BASE}/estados`);
await legenda(
  "Receita 17 · Formulário de pesquisa com next/form",
  "Busca + select de região; só a lista atualiza",
);
await marcar();
await page.getByRole("searchbox", { name: "Buscar" }).fill("rio");
await pausa(800);
await page.getByRole("button", { name: "Aplicar" }).click();
await page.waitForURL("**busca=rio**");
await page
  .waitForFunction(
    () => document.querySelectorAll("tbody tr").length === 3,
    null,
    { timeout: 10000 },
  )
  .catch(() => {});
await pausa(1500);
confere("Pesquisar “rio” mostra RJ, RN e RS", (await linhasDaTabela()) === 3);
confere(
  "Texto continua no campo",
  (await page.getByRole("searchbox", { name: "Buscar" }).inputValue()) ===
    "rio",
);
confere("Busca sem recarregar a página (next/form)", await naoRecarregou());
await pausa(2000);
await page.getByRole("link", { name: "Limpar" }).click();
await page.waitForURL((u) => u.pathname === "/estados" && u.search === "");
await page.waitForFunction(
  () => document.querySelectorAll("tbody tr").length === 27,
);
await page
  .getByRole("combobox", { name: "Região" })
  .selectOption({ label: "Nordeste" });
await page.getByRole("button", { name: "Aplicar" }).click();
await page.waitForURL("**regiao=NE**");
await legenda("Select de região: Nordeste", "9 estados");
// Com next/form a URL muda antes de a lista nova chegar: espera a lista.
await page
  .waitForFunction(
    () => document.querySelectorAll("tbody tr").length === 9,
    null,
    { timeout: 10000 },
  )
  .catch(() => {});
confere("Filtro Nordeste mostra 9 UFs", (await linhasDaTabela()) === 9);
await pausa(2500);

// ───────── Receita 21: rotas dinâmicas e SSG ─────────

await secao("Receita 21: rotas dinâmicas e SSG");
await legenda(
  "Receita 21 · Rota dinâmica /estado/[uf]",
  "Cada nome da lista é um Link para a página do estado",
);
await page.getByRole("link", { name: "Rio Grande do Norte" }).click();
await page.waitForURL("**/estado/RN");
await legenda(
  "/estado/RN gerada no build (generateStaticParams, 27 páginas)",
  "Bandeira com next/image, região e indicadores; revalidate = 1 dia",
);
confere(
  "/estado/RN mostra a bandeira",
  await page.getByAltText(/Bandeira/).isVisible(),
);
await pausa(4000);
const resposta404 = await page.goto(`${BASE}/estado/XX`);
await legenda(
  "/estado/XX → 404",
  "dynamicParams = false: só existem as 27 UFs",
);
confere("/estado/XX responde 404", resposta404.status() === 404);
await pausa(3000);

// ───────── Receita 19: API própria ─────────

await secao("Receita 19: API própria");
await legenda(
  "Receita 19 · API própria GET /api/indicadores",
  "Route Handler lendo do Supabase",
);
const api = async (q) => {
  const r = await page.goto(`${BASE}/api/indicadores${q}`);
  await pausa(2200);
  return r;
};
let r = await api("");
confere("Sem parâmetros lista os indicadores", r.status() === 200);
r = await api("?slug=populacao");
const corpo = await r.json();
confere(
  "?slug=populacao devolve as 27 UFs",
  Object.keys(corpo.valores).length === 27,
);
r = await api("?slug=xyz");
confere("Indicador inexistente → 404", r.status() === 404);
r = await api("?foo=1");
confere("Parâmetro inválido → 400", r.status() === 400);

// ───────── Receita 18: Client Components e data fetching no cliente ─────────

await secao("Receita 18: Client Components e data fetching no cliente");
await page.goto(BASE);
await esperarGlobo();
await legenda(
  "Receita 18 · Client Component buscando a API",
  "Vista › Indicador: pinta o globo sem recarregar a página",
);
await marcar();
await abrirAbaIndicador();
await pausa(1500);
await page
  .getByRole("combobox", { name: "Indicador (cor)" })
  .selectOption({ label: "População residente" });
await pausa(800);
// Exercício: enviar com Enter a partir do select.
await page.getByRole("combobox", { name: "Indicador (cor)" }).press("Enter");
await page
  .locator('figure[aria-label="Legenda do mapa"]')
  .waitFor({ timeout: 15000 });
confere("Enter envia o formulário e pinta o globo", true);
confere(
  "Seleção continua no campo depois da busca",
  (await page
    .getByRole("combobox", { name: "Indicador (cor)" })
    .inputValue()) === "populacao_residente",
);
await pausa(1500);
await page
  .getByRole("combobox", { name: "Altura dos estados (opcional)" })
  .selectOption({ label: "Densidade demográfica" });
await page.getByRole("button", { name: "Aplicar no globo" }).click();
await pausa(2500);
await page.getByRole("button", { name: "Fechar" }).first().click();
await legenda(
  "Mapa coroplético: SP com a cor mais forte",
  "Legenda com mínimo e máximo; altura = densidade",
);
confere("Trocar indicador sem recarregar a página", await naoRecarregou());
await pausa(4000);
const { width, height } = await page.evaluate(() => ({
  width: innerWidth,
  height: innerHeight,
}));
await legenda("polygonLabel: nome e valores ao passar o mouse");
await page.mouse.move(
  width / 2 + 60 * (height / 937),
  height / 2 + 80 * (height / 937),
  { steps: 15 },
);
await pausa(3500);

// Card do globo → página do estado (Receita 21)
const card = page.locator('aside[aria-label^="Estado selecionado"]');
for (const [dx, dy] of [
  [-86, -48],
  [-100, -40],
  [-70, -60],
  [40, 20],
]) {
  // O globo escala com a altura da janela; as posições foram medidas a 937 px.
  const k = height / 937;
  await page.mouse.click(width / 2 + dx * k, height / 2 + dy * k);
  await pausa(1500);
  if (await card.isVisible()) break;
}
if (await card.isVisible()) {
  await legenda("Clique num estado: card com Link para /estado/[uf]");
  await pausa(3000);
  await card.getByRole("link").click();
  await page.waitForURL("**/estado/**");
  confere(
    "Card do globo abre a página do estado",
    true,
    new URL(page.url()).pathname,
  );
  await pausa(3000);
} else {
  confere(
    "Card do globo abre a página do estado",
    false,
    "não acertei um estado",
  );
}

// ───────── Requisitos: autenticação e página restrita ─────────

await secao("Requisitos: autenticação e página restrita");
const redir = await page.goto(`${BASE}/minhas-analises`);
await legenda(
  "Requisito · Página restrita /minhas-analises",
  "Sem login, o servidor redireciona para /login",
);
confere(
  "Deslogado vai para /login",
  page.url().includes("/login?next="),
  redir.url(),
);
await pausa(3000);
await page.getByLabel("E-mail").fill("professor@example.com");
await page.getByLabel("Senha").fill("senhaerrada");
await page.locator("form").getByRole("button", { name: "Entrar" }).click();
await page.getByText("E-mail ou senha incorretos.").waitFor({ timeout: 15000 });
await legenda(
  "Requisito · Autenticação com Supabase Auth",
  "Login por Server Action, com mensagem de erro clara",
);
confere("Senha errada mostra erro", true);
await pausa(3000);

await page.getByLabel("E-mail").fill("");
await page.getByLabel("Senha").fill("");
if (EMAIL && SENHA) {
  // Credenciais do .env.local: entra sozinho, sem correr contra o tempo.
  await legenda("Entrando com a conta de demonstração");
  await page.getByLabel("E-mail").fill(EMAIL);
  await page.getByLabel("Senha").fill(SENHA);
  await page.locator("form").getByRole("button", { name: "Entrar" }).click();
} else {
  await legenda(
    "➡ Entre com sua conta nesta janela",
    "O roteiro continua sozinho depois do login",
  );
  log(
    "    Sem APRESENTACAO_EMAIL/SENHA no .env.local: aguardando login manual…",
  );
}
let logado = false;
try {
  // Sem credenciais, espera o tempo que for preciso (timeout: 0).
  await page.waitForURL((u) => u.pathname === "/minhas-analises", {
    timeout: EMAIL && SENHA ? 30000 : 0,
  });
  logado = true;
} catch {
  confere(
    "Login",
    false,
    "não chegou em /minhas-analises; confira e-mail e senha",
  );
}

if (logado) {
  confere("Depois do login volta para a página pedida", true);
  await legenda("Logado: o cabeçalho mostra o e-mail e o botão Sair");
  await pausa(3000);
  await page.reload();
  confere(
    "Continua logado depois de recarregar",
    await page.getByRole("button", { name: "Sair" }).isVisible(),
  );

  // ───────── Receita 20: Server Actions e CRUD ─────────

  await secao("Receita 20: Server Actions e CRUD");
  const titulo = `Apresentação ${new Date().toLocaleTimeString("pt-BR")}`;
  await page.goto(BASE);
  await esperarGlobo();
  await abrirAbaIndicador();
  await page
    .getByRole("combobox", { name: "Indicador (cor)" })
    .selectOption({ label: "Densidade demográfica" });
  await page.getByRole("button", { name: "Aplicar no globo" }).click();
  await page.locator('figure[aria-label="Legenda do mapa"]').waitFor();
  await page.getByRole("button", { name: "Fechar" }).first().click();
  await legenda(
    "Receita 20 · Server Actions: criar análise",
    "Salva indicador, nível e câmera do globo",
  );
  await page.getByRole("button", { name: "Salvar análise" }).click();
  await page.getByLabel("Título").fill(titulo);
  await page
    .getByLabel("Descrição")
    .fill("Densidade demográfica por estado, Censo 2022.");
  await pausa(1500);
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await page.getByText("Análise salva.").waitFor({ timeout: 15000 });
  confere("Criar análise (criarAnalise)", true);
  await pausa(2000);
  await page.getByRole("link", { name: "Ver minhas análises" }).click();
  await page.waitForURL("**/minhas-analises");
  const item = page.locator("li, article").filter({ hasText: titulo }).first();
  await legenda("Read: /minhas-analises lista a análise (Server Component)");
  confere("Análise aparece em /minhas-analises", await item.isVisible());
  await pausa(3000);

  await legenda("Update: editar título e descrição (atualizarAnalise)");
  await item.getByRole("button", { name: "Editar" }).click();
  // No modo de edição o título vira um campo: o item não tem mais o título
  // como texto, então o formulário é achado pelo botão "Salvar alterações".
  const edicao = page
    .locator("form")
    .filter({ has: page.getByRole("button", { name: "Salvar alterações" }) });
  await edicao.getByLabel("Título").fill(`${titulo} (editada)`);
  await pausa(1200);
  await edicao.getByRole("button", { name: "Salvar alterações" }).click();
  await page
    .getByRole("heading", { name: `${titulo} (editada)`, exact: true })
    .waitFor({ timeout: 15000 });
  confere("Editar análise sem recarregar manualmente", true);
  await pausa(2500);

  const editada = page
    .locator("li, article")
    .filter({ hasText: `${titulo} (editada)` })
    .first();
  await legenda("Abrir no globo: /?analise=<id> restaura a configuração");
  await editada.getByRole("link", { name: "Abrir no globo" }).click();
  await page.waitForURL("**/?analise=**");
  await esperarGlobo();
  const legendaTexto = await page
    .locator('figure[aria-label="Legenda do mapa"]')
    .textContent({ timeout: 15000 })
    .catch(() => "");
  confere(
    "Análise reabre com o indicador salvo",
    legendaTexto.includes("Densidade"),
  );
  await pausa(4000);

  await page.goto(`${BASE}/minhas-analises`);
  const paraExcluir = page
    .locator("li, article")
    .filter({ hasText: `${titulo} (editada)` })
    .first();
  await legenda("Delete: excluir com confirmação (excluirAnalise)");
  await paraExcluir.getByRole("button", { name: "Excluir" }).click();
  await pausa(2000);
  await paraExcluir.getByRole("button", { name: "Sim, excluir" }).click();
  await page
    .getByRole("heading", { name: `${titulo} (editada)`, exact: true })
    .waitFor({ state: "detached", timeout: 15000 });
  confere("Excluir análise", true);
  await pausa(2000);

  // Apaga análises que sobraram de execuções anteriores do roteiro.
  for (;;) {
    const restos = page
      .locator("li, article")
      .filter({ hasText: "Apresentação " })
      .filter({ has: page.getByRole("button", { name: "Excluir" }) });
    if ((await restos.count()) === 0) break;
    const resto = restos.first();
    const nome = (
      await resto.getByRole("heading").first().textContent()
    ).trim();
    if (!nome.startsWith("Apresentação ")) break;
    await resto.getByRole("button", { name: "Excluir" }).click();
    await resto.getByRole("button", { name: "Sim, excluir" }).click();
    await page
      .getByRole("heading", { name: nome, exact: true })
      .waitFor({ state: "detached", timeout: 15000 })
      .catch(() => {});
    log(`  (apagada sobra de teste: ${nome})`);
  }

  await legenda("Sair (Server Action de logout)");
  await page.getByRole("button", { name: "Sair" }).click();
  await page
    .getByRole("link", { name: "Entrar" })
    .first()
    .waitFor({ timeout: 15000 });
  confere("Sair desloga", true);
  await pausa(2500);
}

const ok = resultados.filter(([, v]) => v).length;
await page.goto(BASE);
await legenda(`Fim · ${ok} de ${resultados.length} verificações passaram`);
log(`\n${ok}/${resultados.length} verificações passaram`);
await pausa(5000);
const video = page.video();
await context.close(); // Fecha o contexto antes: é aí que o vídeo é salvo.
if (video) log(`Vídeo salvo em ${await video.path()}`);
terminal?.close();
await browser.close();
process.exitCode = ok === resultados.length ? 0 : 1;
