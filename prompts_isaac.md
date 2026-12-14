# Prompts do Isaac no projeto CentralBR

Prompts usados com IA nas issues que o Isaac implementou, separados por issue.

## Issue #1 — Migrar do Pages Router para o App Router

### 1º prompt

```text
Migrar do Pages Router para o App Router

Contexto:
O projeto usa pages/ (Pages Router), mas quero usar app/ (App Router). Server Actions, layouts, loading.js e generateStaticParams só existem no App Router, então esta migração vem antes de tudo.

Crie app/page.js com o globo (o conteúdo atual de pages/index.js)
```

### 2º prompt

```text
O globo usa WebGL/window: mantenha o next/dynamic com ssr: false dentro de um componente com "use client"
```

### 3º prompt

```text
Mova o que está em pages/_app.js (CSS global, MapContext) para o layout raiz
```

### 4º prompt

```text
Marque com "use client" os componentes que usam estado, efeitos ou eventos (SettingsPanel, ZoomControl, MapContext...)
```

### 5º prompt

```text
Apague pages/ depois que tudo funcionar
```

### 6º prompt

```text
Separe componentes reaproveitáveis com export nomeado e pelo menos um componente que recebe props
```

### 7º prompt

```text
Verifique os critérios de aceite:
- npm run dev abre o globo em / igual a antes (estados, regiões, painel de configurações)
- npm run build passa sem erros
- npm run check (Biome) sem erros
```

## Issue #3 — Configurar o Supabase (projeto, variáveis de ambiente e cliente)

### 1º prompt

```text
Configurar o Supabase (projeto, variáveis de ambiente e cliente)

O que fazer:
- Criar o projeto no Supabase e dar acesso aos 3 integrantes

- Instalar @supabase/supabase-js e @supabase/ssr

- Criar lib/supabase/server.js (Server Components, Server Actions, rotas de API) e lib/supabase/client.js (Client Components), como na documentação do @supabase/ssr para Next.js

- .env.local com NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY (já ignorado pelo .gitignore; conferir)

- Criar .env.example com os nomes das variáveis, sem valores

- Nunca commitar a service_role key
```

### 2º prompt

```text
Verifique os critérios de aceite:
- Uma página de teste consegue ler uma tabela do Supabase no servidor
- Os 3 integrantes conseguem rodar o projeto localmente com o próprio .env.local
```

## Issue #4 — Modelar o banco e popular com dados do IBGE

### 1º prompt

```text
Modelar o banco e popular com dados do IBGE

Contexto:
O banco guara os dados que vão ser cruzados no mapa e as análises salvas pelos usuários.

Crie as seguintes tabelas (SQL guardado no repositório, ex: supabase/schema.sql):

- estados: uf (PK, ex.: RN), codigo_ibge, nome, regiao
- indicadores: id, slug (ex.: populacao), nome, unidade, fonte, ano
- valores: uf → estados, indicador_id → indicadores, ano, valor
- analises: id, user_id → auth.users, titulo, descricao, indicador_x, indicador_y (opcional), nivel (estados/regioes), publica (bool), created_at, updated_at
```

### 2º prompt

```text
Ativar RLS: estados, indicadores e valores com leitura pública; analises com leitura/escrita só pelo dono (e leitura pública quando publica = true)
```

### 3º prompt

```text
Faça um script de seed (ex.: scripts/seed-ibge.mjs) que baixa da API do IBGE (servicodados.ibge.gov.br) pelo menos 3 indicadores por estado. Sugestões: população, PIB per capita, área territorial, densidade demográfica
```

### 4º prompt

```text
Os códigos IBGE devem bater com o codigo_ibg de public/data/brazil_states.json
```

### 5º prompt

```text
Verifique os critérios de aceite:
- As 27 UFs com pelo menos 3 indicadores no banco
- schema e o seed rodam do zero num projeto Supabase novo
```

## Issue #7 — API própria: GET /api/indicadores

### 1º prompt

```text
API própria: GET /api/indicadores

O que fazer:
app/api/indicadores/route.js com export async function GET(request)
- sem parâmetros: lista os indicadores disponíveis
- ?slug=populacao&ano=2022: valores do indicador por UF, ex. { indicador: {...}, valores: { RN: 3302729, ... } }
```

### 2º prompt

```text
Ler os dados do Supabase(API lendo do próprio banco)
```

### 3º prompt

```text
Responder com Response.json(...); status 400 para parâmetro inválido e 404 para indicador inexistente
```

### 4º prompt

```text
Não colocar page.js e route.js na mesma pasta
```

### 5º prompt

```text
Verifique os critérios de aceite:
- http://localhost:3000/api/indicadores?slug=populacao devolve o JSON das 27 UFs
- Nenhuma chave secreta aparece no navegador
```
