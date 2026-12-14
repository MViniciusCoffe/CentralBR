# Prompts do Marcus no projeto CentralBR

Prompts que enviei ao Claude Code nas conversas deste projeto, separados por conversa e por data (horário de Brasília). As respostas do assistente não estão aqui.

## Chat 1: ESLint, Prettier e Biome

23/11/2026 a 30/11/2026 · 19 prompts

### 23/11/2026

**1.** 15:46

> Pegue um pouco do contexto desse projeto e me diga duas coisas, 1, se dá para a gente trocar esse eslint com prettier pelo biome e 2 por que o globo não está carregando. Talvez usar um pouco de go ajude

**2.** 16:05

> Podemos já fazer a troca pelo biome? Falo do backend go para carregarmos as texturas e depois renderizar, não sei se o javascript é a linguagem mais rápida para processar esses dados. SObre o erro, fica infinitamente carreganod mapa aparecendo na tela

**3.** 16:09 · com imagem anexada

> Como que eu resolvo esse problema?

**4.** 16:13

> Em quantos commits podemos organizar essas mudanças?

**5.** 16:14

> Não faça os commits, quero que você me mostre a ordem dos comandos e commits para mim fazer manualmente e checkar cada mudança

**6.** 16:40

> Continue os commits de onde eu parei e faça o resto, já consegui dar uma olhada

**7.** 16:43 · com imagem anexada

> Estranho, quando eu rodo os checks do biome, ainda faltam algumas mudanças para fazer de warnings. E existe esse erro quando rodo no firefox

**8.** 16:51

> Faça uma medição da performance da página, e depois vamos comparar após algumas mudanças de otimização

**9.** 16:59 · com imagem anexada

> Por que o MCP abre duas abas do google?

**10.** 17:01

> Ok, vamos fazer essas mudanças uma por uma. Primeiramente, vamos pro mais fácil pro mais difícil, por que simplificar a geometria não vai causar percas visíveis? Como assim?

**11.** 17:06

> Ok, faça esses 3 e depois meça para ver o que mudou

**12.** 17:14

> Ok, qual o próximo passo? O que exatamente eu tenho que fazer?

**13.** 17:19

> Pode fazer para mim então, nem sabia que você fazia, mas pode fazer

**14.** 17:43

> É assim que os mapas globais funcionam? Tipo google maps? Etc? E funcionam de uma forma bem performática e quase 100 fps?

**15.** 21:38

> Ok, essas modificações avançadas podem ficar para depois. Como que eu commito as mudanças de agora?

**16.** 22:00

> Feito! Quais coisas legais dá para fazer nesse site? Tipo, o que dá para implementar? Por que por enquanto só tem o globo. Minha ideia seria fazer algo com mapas e cruzamento de dados

### 26/11/2026

**17.** 20:17 · com imagem anexada

> Ok, precisamos disso, e também precisamos fazer de acordo com as receitas que o professor pediu. https://escritos.fabricio10.chatgpt.site/ensino/
>
> Das receitas 13 a 20. Também estou num grupo com Isaac e Ícaro. Botem as tarefas que podemos fazer nas issues bem direitinho, mas separe das issues que já temos.

### 30/11/2026

**18.** 20:29

> Quero que você faça o setup das branches nesse computador, a main e dev. E depois, quero que você dê um responsável para as issues

**19.** 20:39

> Ok, feche as issues que estão feitas

## Chat 2: Status de issues e PRs do projeto

06/12/2026 · 17 prompts

### 06/12/2026

**1.** 15:43

> Qual a situação desse projeto de agora? Contando issues, documentação, prs em aberto e fechadas etc?

**2.** 15:47

> Ok, vamos começar a minha parte. Por onde eu começo? Apague também os restos de trabalho feito, tipo issues que já foram feitas, feche elas, branches também. Vamos mergear tudo na dev

**3.** 16:02

> Ok, primeiro lugar, olhe a documentação oficial do supabase, a mais atualizada, e corrija o nome das variáveis de ambiente necessárias em todo o código para não causar confusão

**4.** 17:03

> Peguei as duas variáveis públicas e a secreta, só falta a do DB, ela é usada em algum lugar do código? Ela está presente em algum local? Ou tenoh que pedir ela pros meus colegas?

**5.** 17:11

> Alguma das issues que eu vou fazer precisa dessa variável? Ou ela não atrapalha meu trabalho por agora?

**6.** 17:15

> Ok, quero que você usando o servidor de mcp dê uma testada em como o programa está agora, depois me mostre usando o playright em câmera lenta o que dá para fazer também. Fazemos isso antes de programar qualquer coisa além das variáveis de ambiente

**7.** 17:25

> Tá dizendo então que as mudanas não foram passadas como migration pro banco?

**8.** 17:31

> Agora sim, tenho a senha do banco. Poderia aplicar essas migrations? Acho que usaram o banco local para aplicar isso, depois teste a funcionalidade novamente

**9.** 17:40

> Ok, pode mergear isso na dev e vamos partir para as minhas issues. O que são essas análises? Pode rodar uma para mim ver? Não sei ainda como mexer nisso

**10.** 17:47 · com imagem anexada

> Estou tentando criar a conta com esse e-mail e com a senha 123456, não está indo e não sei qual o erro, além disso, o botão criar conta não leva a nenhuma janela e deixa o input com um aviso de preencher para continuar, confundindo os usuários, já que ambos usam os mesmos inputs

**11.** 17:53

> Agora funcionou

**12.** 18:06

> O que essas análises fazem de prático?

**13.** 18:07

> Ok, então vamos começar. Como que ficará esse layout? Vamos começar isso

**14.** 18:24

> Corrija esses pontos, do biome pegar erro em tudo, também ajuste essas branches separadas, teste sair, adicione sobre autor uma seção com os outros autores também do projeto, e também, quando finalizar essa parte, mergeie tudo em dev, depois teste direitinho e depois finalize a issue como concluída para depois irmos para as próximas

**15.** 18:33

> Ok, abra de novo para mim sair do jeito normal

**16.** 23:19

> A 10, 11 e 12 já estão feitas?

**17.** 23:21

> Abra novamente

## Chat 3: Organização de branches e issues

12/12/2026 a 13/12/2026 · 13 prompts

### 12/12/2026

**1.** 14:51

> Como que as branches e issues estão organizadas agora? Algumas issues já estão feitas? E quanto as outras branches?

**2.** 14:56

> Ok, feche o que precisar ser fechado, organize o que precisar organizar e teste as coisas que estão implementadas

**3.** 15:35

> Show, agora quero que você faça uma lista de todos os prompts que eu usei nesse projeto para colocar num arquivo chamado promts_marcus.md, separado por chat e data

**4.** 15:56

> Ok, agora quero que você faça o pull para a dev e me mostre se a issue 9 está ok

**5.** 16:06

> E agora?

**6.** 16:11

> Ok, quero que você me mostre como funciona cada função do que foi de novo adicionado e para que serve. Depois corrija esses erros do biome, adicione uma descrição pra esse PR e coloque closes #9

**7.** 16:30

> Mostre a funcionalidade no playright para mim, deposi mergeie

### 13/12/2026

**8.** 21:30

> Ok, agora o prompts está atualizado?

**9.** 22:41

> Olhe se os indicadores estão funcionando na branch dev

**10.** 22:44

> Ok, corrija a formatação, feche a #8, marque na épica e veja se o link do vercel está funcionando, pois já o colocamos lá

**11.** 23:23

> Os prompts do pessoal já estão na raiz?

**12.** 23:36

> Agora os prompts estão aqui

**13.** 23:42

> Beleza, dá uma organizada nisso daí e me manda isso daqui para mim mandar a atividade
>
>
> Nome da Tarefa:
> Unidade 3 - Projeto
> Descrição:
>
> Responda com:
>
> - link para seu projeto no github.
>
> - nomes dos integrantes do grupo
>
> - breve descrição da evolução em relação à semana anterior
>
>  
>
> Certifique-se de que, na documentação do projeto, você incluiu as interações com a IA (seus prompts). Você pode pedir para a própria IA fazer esse registro ou configurar um agente que faça isso automaticamente.
> Período:
> Inicia em 02/12/2026 às 00h00 e finaliza em 13/12/2026 às 23h59
