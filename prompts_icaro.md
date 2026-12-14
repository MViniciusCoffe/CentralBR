# Prompts do Ícaro no projeto CentralBR

Prompts usados com IA nas issues que o Ícaro implementou, separados por issue.

## Issue #5 — Página /estados

### 1. Implementação

```text
Implemente a issue #5 no projeto Next.js (App Router), em uma branch nova criada a partir de origin/dev.

Rota: app/estados/page.js
- Server Component assíncrono (export default async function), sem "use client".
- Busca de dados no servidor: consultar as tabelas estados, indicadores e valores no Supabase (Postgres) em paralelo, com Promise.all. A API do IBGE é a alternativa. Se a consulta falhar, mostrar um aviso na página em vez de lançar erro.
- Query params: a prop searchParams é uma Promise no Next 15+. Desestruture com await e valores padrão:
  const { regiao = "", ordem = "nome", busca = "" } = await searchParams
  - regiao ∈ {N, NE, CO, SE, S}; ordem ∈ {nome, populacao, area, densidade}; busca = texto livre por nome ou sigla.
  - Valores inválidos voltam ao padrão.
- Formulário de filtros com method GET para a própria rota. O atributo name de cada campo deve ser igual ao parâmetro lido em searchParams.
- Renderização: tabela gerada com Array.prototype.map(), com a sigla da UF como key.
- Cada linha mostra a bandeira ou um ícone do estado (exercício 2).

Critérios de aceite:
- GET /estados → lista as 27 UFs
- GET /estados?regiao=S → lista apenas PR, SC e RS

No final, descreva as alterações arquivo por arquivo: o que mudou e por quê. Não faça commit nem push.
```

### 2. Roteiro de teste

```text
Escreva o roteiro de teste manual da issue #5 em ambiente de desenvolvimento:
1. Comando para subir o servidor (npm run dev) e a URL base.
2. Tabela de requisições GET com searchParams: os critérios de aceite, combinações de regiao, ordem e busca, e valores inválidos, com o resultado esperado de cada uma.
3. Comportamento esperado do formulário GET: atualização da query string e o botão "Limpar".
4. Checagens visuais: ícones, números no formato pt-BR e rolagem horizontal da tabela em telas estreitas.
5. Diagnóstico dos erros comuns: Supabase não configurado, .env.local não lido, banco sem o seed.
```

### 3. Checklist antes do commit

```text
Rode a checklist de pré-merge da issue #5 e liste o que falta:
- next build (produção) sem erros. Informe se /estados é renderizada como estática ou dinâmica, já que lê searchParams.
- Lint e formatação com Biome só nos arquivos alterados.
- Se o README precisa ser atualizado.
- Quais arquivos entram no commit (.env.local fica de fora).
- A branch de destino correta do PR.
```

### 4. Descrição do PR

```text
Gere o título do PR no padrão Conventional Commits (ex.: "feat: ...") e a descrição em Markdown para a branch 5-pagina-estados → dev, com estas seções:
- O que muda (incluindo "Closes #5");
- Arquivos alterados;
- Como testar: checklist com os critérios de aceite e as URLs com searchParams;
- Resultado do next build.
```

## Issue #9 — Página /estado/\[uf\]

### 1. Implementação

```text
Implemente a issue #6 com o mesmo fluxo da issue #5: branch própria, testes e relatório de mudanças, sem commit.

Rota dinâmica: app/estado/[uf]/page.js
- Server Component async que recebe { params } e lê const { uf } = await params (o nome da variável é o mesmo do diretório [uf]).
- Mostra nome, região, bandeira e todos os indicadores da UF, buscados no Supabase.
- generateStaticParams() retorna as 27 UFs: [{ uf: "AC" }, ..., { uf: "TO" }].
- export const dynamicParams = false → UF fora da lista retorna 404.
- export const revalidate = 86400 (60*60*24, ISR diária).
- app/estado/[uf]/loading.js com o indicador de carregamento (streaming de UI).
- Bandeira renderizada com o componente Image de next/image (exercício 2).
- Links com o componente Link de next/link: em cada linha da tabela de /estados (issue #5) e no card que aparece ao clicar num estado no globo.

Critérios de aceite (validar com next build + next start, porque em dev as páginas não são pré-renderizadas):
- A saída de npm run build mostra /estado/[uf] com as 27 páginas geradas estaticamente (SSG).
- GET /estado/XX → 404.

No final, explique as mudanças arquivo por arquivo.
```

## Issue #8 — Indicadores

### 1. Implementação

```text
Implemente esta funcionalidade em uma branch nova a partir de origin/dev. Teste e explique as mudanças arquivo por arquivo, sem commit.

- Na aba "Vista" do SettingsPanel, crie um formulário Client Component ("use client") com indicador (slug) e ano, usando <form action={handleAction}> e formData.get().
- handleAction faz fetch em /api/indicadores?slug=... e guarda o resultado com useState no HomeView. O HomeView passa o callback ao formulário e os valores ao Globe via props.
- No Globe, troque a cor fixa de polygonCapColor por uma escala (d3-scale + d3-scale-chromatic) entre o mínimo e o máximo. O polygonLabel mostra o nome e o valor do estado.
- Adicione uma legenda com o gradiente e os valores mínimo e máximo.
- Exercícios da Receita 18: manter a seleção após a busca (segundo useState), desabilitar o botão durante o carregamento e enviar com Enter.
- Extra: polygonAltitude proporcional a um segundo indicador.

Critérios de aceite: "População" pinta SP com a cor mais forte, e trocar o indicador não trava o globo nem recarrega a página.
```

### 2. Edição: remover o campo de ano

```text
Ajuste o formulário da aba "Vista": remova o campo de ano e deixe só o indicador (slug).

- O ano não é mais escolhido pelo usuário. Para cada indicador, use o ano mais recente que tem dados na resposta de /api/indicadores?slug=..., calculado com Math.max sobre os anos retornados.
- Filtre os valores por esse ano antes de passá-los ao Globe. A escala de cores, a legenda e o polygonLabel usam só os dados desse ano.
- Mostre na legenda qual ano está sendo exibido.
- Remova o estado e as referências ao ano que não forem mais usados.

Os critérios continuam valendo: "População" pinta SP com a cor mais forte, e trocar o indicador não trava o globo nem recarrega a página. Teste e explique as mudanças arquivo por arquivo, sem commit.
```

### 3. Correção: silhueta duplicada

```text
Corrija este bug no Globe: quando escolho um indicador, aparece uma cópia da silhueta de cada estado flutuando acima do estado original.

- Descubra a causa antes de mudar o código. Suspeitas:
  - polygonsData recebendo os estados duas vezes (features antigas mais as novas, com os valores do indicador);
  - uma segunda camada de polígonos criada ao aplicar a escala de cores;
  - polygonAltitude elevando uma cópia em vez do próprio polígono.
- O globo deve ter um único polígono por estado. Ao trocar de indicador, atualize as cores (polygonCapColor) e o label desses mesmos polígonos, sem duplicar o array.
- Se o polygonAltitude do extra estiver ligado, ele deve só elevar o próprio estado, sem criar outro.

Critério: com qualquer indicador selecionado, cada estado aparece uma única vez, sem silhueta flutuando, e trocar o indicador continua sem travar o globo nem recarregar a página. Explique a causa encontrada e as mudanças arquivo por arquivo, sem commit.
```
