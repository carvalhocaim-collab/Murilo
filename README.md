# Centro de Estudos do Rascunho

Aplicativo pessoal de estudo da **Filosofia do Rascunho**: a trilha de 13 módulos, com revisões espaçadas e níveis desenhados como um templo grego. Funciona no celular e no computador, pode ser instalado na tela inicial e funciona sem internet.

## O que tem nesta versão (0.1)

- **Início**: revisões do dia, módulo atual e placar honesto (quanto você lembrou nas revisões dos últimos 30 dias).
- **Menu**: 4 itens fixos (Início, Matérias, Revisões, ENEM) e o “Mais”, em três grupos: Estudar, Vida real e Seu espaço. O Templo fica dentro da Filosofia do Rascunho; o Método, em Ajustes; a coruja do alto da tela abre a assistente, a professora e o Responder. Os endereços antigos continuam valendo.
- **Páginas em partes**: as páginas longas mostram uma parte por vez (`src/componentes/Dividir.tsx`).
- **Templo**: as 4 etapas e os 13 módulos, cada um com os 5 níveis (Vocabulário, Mapa, Argumento, Crítica, Autoria).
- **Lição**: pergunta de abertura → texto-base → explicar de memória → fechamento.
- **Revisões**: cartões com resposta escrita, agendados pelo FSRS (o algoritmo do Anki), com módulos intercalados.
- **Exercícios** de cada módulo, guardados como versões datadas.
- **Biblioteca**: 7 áreas, 46 fichas de pensadores, 100 livros em escada do nível 1 ao 5, plano de 12 meses e diálogos do Rascunho. Marque o que quer ler, está lendo ou leu, e anote cada livro. Cada livro mostra o que ler antes dele.
- **Aulas**: 53 aulas de pensadores nas 7 áreas, com linha do tempo e cartões que entram nas revisões. Dá para ouvir a aula inteira com a voz do aparelho: ela lembra onde você parou, volta ou pula trechos e muda a velocidade.
- **Aula guiada** (`#/guiada/<aula>`): em 91 aulas das 7 matérias, a Coruja explica cada ideia, pergunta e só avança quando o essencial está certo, com ajuda em degraus. Os roteiros (pergunta, ideias esperadas, erros comuns e palavra-chave de cada passo) ficam em `conteudo/guiadas/`, um arquivo por matéria. Uma aula nova só ganha o botão quando o roteiro dela entra ali. **Perguntas escritas pelo Claude, ainda a revisar.**
- **Aulas conferidas**: as 15 aulas de Filosofia, as 12 de Ciências, as 11 de Economia, as 13 de Política, as 15 de Psicologia, as 12 de Sociologia e 13 das 21 de História mostram “Fatos conferidos”, com as fontes e o que mudou no texto (campo `revisao` em `conteudo/aulas/`). As outras 8 de História, sobre a política brasileira recente, já tinham outro selo de conferência.
- **Mundo**: mapa clicável com 26 países. Cada país tem ficha, geografia, a história em capítulos, linha do tempo, ligações com as áreas e livros do mais fácil ao mais difícil. Mais 74 momentos marcantes da história de cada área. **Ainda a revisar.**
- **Brasil hoje** (`#/brasil`): os problemas atuais do país, com números, fonte e data, o que é fato e o que está em debate, soluções de lados políticos diferentes (quem defende, evidência, custo e limites) e um espaço para escrever a sua proposta e receber a crítica da Coruja. Por enquanto: pobreza e desigualdade, educação e violência. Os textos ficam em `conteudo/brasil/`; ao atualizar um número, mude também a data em `conferido`. **Ainda a revisar.**
- **Direitos e leis** (`#/direitos`): 67 leis explicadas em 16 temas, em dois grupos: o que você não pode ou não deve fazer (`"tipo": "dever"`) e o que é seu por direito. Cada lei traz o que diz, por que existe, exemplos, limites, o que fazer e fonte. “Aconteceu comigo” vai da situação à lei. Os textos ficam em `conteudo/direitos/`; ao rever uma lei, mude também a data em `conferido`. Não substitui advogado. **Ainda a revisar.**
- **Como o Brasil é governado** (em `#/materia/politica`): quem faz o quê (`#/politica/poderes`, 14 cargos e o jogo “De quem é a tarefa?”), como a Justiça funciona (`#/politica/judiciario`) e como uma lei nasce e se lê (`#/politica/leis`). Os textos também ficam em `conteudo/direitos/`.
- **Os partidos** (`#/politica/partidos`): os 30 partidos registrados, com o que dizem de si, seis votações, dinheiro, casos na Justiça e uma pergunta para cobrar de cada um; o “Voto às cegas” (as respostas não são guardadas); e por que o país se dividiu, com paralelos na história. O app não dá nota nem diz qual partido é bom ou ruim, e aplica o mesmo critério a todos. Os textos ficam em `conteudo/partidos/`, e o gerador confere se tudo tem fonte e se as contas fecham; ao rever, mude a data em `conferido`. **Ainda a revisar.**
- **Conferir antes de torcer** (`#/politica/conferir`): três práticas. Oito frases políticas em que a pessoa diz primeiro se quer que seja verdade e só depois julga, com quem disse, a prova, o que falta e a fonte (as respostas não são guardadas); um roteiro de conversa com quem discorda; e “O que me faria mudar de ideia”, que o Início lembra de reler depois de 90 dias. As frases ficam em `src/dados/conferir.ts`: os dois lados têm o mesmo número de verdades, enganos e falsos, e o teste confere isso; ao rever, mude `CONFERIDO`. **Ainda a revisar.**
- **Pessoas da história**: 33 pessoas que mudaram os grandes momentos (as sub-histórias), ligadas aos momentos, países e aulas, com cartões.
- **Matemática todo dia**: a sessão de hoje sempre tem um passo de matemática, que ocupa cerca de um quarto do tempo. São 19 aulas explicadas (`#/capacidades/<área>/<habilidade>/aula`), das quatro operações à função do 2º grau: tentar antes, a ideia com um esquema, um exemplo resolvido, um exercício feito junto com dicas e 5 questões sozinho. Quem escolhe a aula do dia é `src/dados/matematicaDoDia.ts`; quando todos os degraus estão firmes, entram as questões de matemática do ENEM.
- **ENEM**: as quatro áreas da prova, com 47 temas (o que saber, armadilhas e ligações com o resto do app) e 232 questões, com cronômetro, simulado geral ou por área e caderno de erros. Os temas de física, química, literatura e inglês trazem um exemplo resolvido passo a passo. 200 questões são oficiais, das provas de 2020 e de 2022 a 2025 (caderno azul), com o ano e o número; a resposta é conferida com o gabarito do Inep nos testes. As outras 32 imitam o estilo da prova. As explicações foram escritas pelo Claude.
- **Filosofia do Rascunho** (`#/rascunho`): a área da sua filosofia. Versões com datas e o que mudou, os textos originais para ler sem alteração (documento 0.5, Livro, Salmos, conto e jogo), as 51 ideias e princípios com a origem de cada uma e a sua decisão (aprovar, modificar, pensar, descartar, com histórico), 11 críticas de outros autores para responder por escrito, conexões com cerca de 40 autores e um caderno para a versão 0.6. Os textos ficam em `filosofia-do-rascunho/` e o app nunca os altera.
- **Relações**: uma ficha para cada amigo, que separa o que a pessoa disse do que você supõe, com favoritos, coisas a evitar, datas que importam e sugestões para a próxima conversa. Só sai do aparelho cifrada, se você ligar a sincronização.
- **Lidar com manipulação** (`#/relacoes/defesa`): 13 táticas (como aparecem, o que dizer, quando podem ser inocentes e a força da evidência), 10 cenas de treino, o treino da rajada, como agir com quem corta e fala sem parar, dez das 48 Leis do Poder lidas do lado de quem se defende, e um debate difícil com a Coruja (`#/coruja/defesa/treino`). O foco é defesa, e não uso. Os casos reais seguem a mesma régua para lados políticos opostos. Os textos ficam em `src/dados/defesa.ts`. **Ainda a revisar.**
- **Super Coruja** (`#/assistente`, e o botão da coruja em todas as telas): a assistente do app inteiro. Recebe um resumo do seu dia (revisões, módulo, ENEM e a lista das fichas), abre a ficha de uma pessoa ou busca conteúdo quando precisa, e devolve botões: abrir a tela certa, guardar algo numa ficha, baixar um lembrete para a agenda. Aceita voz (Falar) e pode ler as respostas em voz alta (no Android, com a voz do celular). Ela sugere; nada é guardado sem você tocar no botão.
- **Responder com a Coruja** (`#/responder`): cole ou compartilhe uma mensagem do WhatsApp; a Coruja reconhece quem mandou, lê a ficha da pessoa e sugere três respostas (curta, calorosa e com pergunta) no seu jeito de escrever, com o que é fato e o que é hipótese. Você edita, copia ou abre no WhatsApp para enviar. Com o app instalado no Android, “Rascunho” aparece no menu Compartilhar.
- **Inglês do dia**: a sessão de hoje tem um passo curto de inglês, dentro do tempo do plano. Vem uma lição e depois dois textos, na ordem do que você já fez (`src/dados/linguas/inglesDoDia.ts`). São 30 textos em três níveis (`src/dados/linguas/textosIngles.ts`), escritos pelo Claude, **ainda a revisar**.
- **Línguas** (`#/linguas`): inglês e russo do zero, seguindo o relatório “Como aprender russo e inglês”. Para cada língua: plano do dia conforme o mês de estudo; frases com revisão espaçada e áudio da voz do aparelho (no russo, o alfabeto vem primeiro e a sílaba tônica é marcada); registro de horas de input com quanto você entendeu; parceiro de conversa com IA que corrige cada erro; trilha de vídeos por nível, com player que liga a legenda na língua e botão para guardar frases como cartões; textos curtos de filosofia, história e ciências; e teste de nível “eu consigo” a cada 3 meses. O curso tem 6 etapas no inglês (do zero ao B2) e 5 no russo (do zero ao A2+), com metas de vocabulário e horas, 29 lições de gramática de inglês e 19 de russo, guia de pronúncia com treino de pares mínimos em várias vozes, treino da sílaba tônica do russo, cartões de escuta e a página “Por que funciona”, com as pesquisas por trás de cada parte. O professor monta a **aula do dia** (revisões, lição, som, escuta e diário ou missão), cada lição tem 10 **exercícios variados** (escolher, montar a frase, completar e ditado), o **diário** é corrigido frase por frase pela Coruja, as **missões de conversa** (8 de inglês e 5 de russo) dão nota e dizem quais objetivos você cumpriu, e cada erro corrigido vai para o **caderno de erros**, onde vira cartão de revisão. Os registros ficam como escritas do módulo `linguas`. **Conteúdo escrito pelo Claude, ainda a revisar.**
- **Estudar com ciência**: cada aula começa com um pré-teste de 3 perguntas para chutar antes de ler (e no fim você compara), tem um mapa visual das ideias, a aula na linha do tempo da área, o argumento como fluxo e um “Por quê?” em cada conceito. No fim dá para ensinar a aula à Coruja (modo “Eu ensino”). As revisões alternam matérias, o Progresso mostra a calibração (a sua certeza bate com o seu acerto?), o simulado do ENEM tem a condição de prova (tempo limite, correção só no fim e análise por disciplina e por tempo) e o app sugere pausas depois de 30 minutos e uma revisão curta antes de dormir.
- **Modo caderno**: responda os cartões no papel e compare com a referência. O Método explica como estudar com o caderno.
- **Ajustes**: tema claro ou escuro, tamanho da letra, meta de lembrança, cartões novos por dia, cópia de segurança.

Ficam para as próximas versões: a professora IA (a Coruja) e Meu Rascunho.

## Regras dos níveis

- O nível 1 está sempre aberto; cada nível seguinte abre quando todos os cartões do anterior foram estudados uma vez.
- Um nível fica de pé quando todos os seus cartões estão **firmes**: lembrados em revisões, com a memória estimada em 14 dias ou mais.
- O nível 5 pede os exercícios escritos do módulo.

## Seus dados

Tudo fica no navegador do aparelho (IndexedDB), sem servidor próprio. Há dois jeitos de tirar os dados dali, e os dois só acontecem se você mandar:

- **Cópia de segurança** (*Ajustes → Seus dados*): um arquivo. Restaurar troca o que está no aparelho.
- **Sincronização** (*Ajustes → Celular e computador juntos*): junta os aparelhos sem apagar nada. Os dados vão cifrados (AES-GCM) para um gist secreto na sua conta do GitHub, e a chave fica só nos aparelhos, dentro do código que você copia de um para o outro. As regras de junção estão em `src/dados/juntar.ts`; o envio, em `src/dados/sincronia.ts`.

## App Android

O workflow `android.yml` gera o APK e, na `main`, publica em Releases. Para o Android atualizar por cima do app antigo, a assinatura precisa ser sempre a mesma: ela vem do segredo `ANDROID_ASSINATURA` do repositório, no formato `senha:arquivo-p12-em-base64`. Sem o segredo, cada APK sai com uma assinatura descartável. **Nunca coloque a assinatura no repositório**, que é público.

## Conteúdo

- `conteudo/trilha-de-estudos.md`: a trilha, copiada do documento “Trilha de estudos da Filosofia do Rascunho”.
- `conteudo/guia-de-pensadores.md`: o “Guia de pensadores e leituras por nível”.
- `conteudo/perguntas-criticas-e-tensoes.json`: as perguntas dos cartões dos níveis 3 e 4, escritas a partir da trilha. **Ainda a revisar.**
- `conteudo/aulas/`, `conteudo/paises/`, `conteudo/paises-detalhe/`, `conteudo/marcos/`, `conteudo/pessoas/` e `conteudo/enem/`: aulas, países (resumo e detalhes) e momentos históricos, em JSON. **Ainda a revisar.**
- `conteudo/aulas/historia/14` a `21`: História do Brasil de 1995 a 2026. Têm campos extras (`linha`, `leituras`, `comparacao`, `fontes`, `conferido`), e `gerar-aulas.mjs` recusa fato ou leitura sem fonte com link. Os fatos foram pesquisados até 22/12/2026 e envelhecem.
- `conteudo/esquemas/`: os esquemas visuais das aulas, um arquivo por área, com a aula como chave. Os tipos (fluxo, ciclo, camadas, linha, eixo, rede, comparar, quadro e desenho) estão em `src/componentes/Esquema.tsx`. O app lê esses arquivos direto, sem gerar nada; `tests/esquemas.test.ts` confere se cada esquema pertence a uma aula e está completo. Aula nova sem esquema funciona normalmente. **Ainda a revisar.**
- `conteudo/enem/`: `temas-*.json` (temas), `questoes.json` (questões de treino) e `oficiais-<área>.json` (questões das provas do Inep). As figuras das provas ficam em `public/imagens/enem/`, com descrição em texto.
- `npm run conteudo` gera `src/conteudo/trilha.json`, `biblioteca.json`, `aulas.json`, `mundo.json` e `enem.json` a partir desses arquivos. Para mudar um texto, edite o `.md` ou o `.json` e rode o comando.

## Desenvolvimento

```bash
npm install
npm run dev       # servidor local
npm test          # testes da lógica de revisões e níveis
npm run build     # versão final em dist/
```

Tecnologia: React, TypeScript, Vite, vite-plugin-pwa, ts-fsrs e idb. A cada push na `main`, o GitHub Actions publica o app no GitHub Pages.

## Coruja, a professora IA

Em `#/coruja` (e nos botões "Perguntar à Coruja" de países, pessoas, marcos, aulas e questões do ENEM) a Coruja explica em níveis, corrige respostas, debate e separa **Fato**, **Hipótese** e **Em debate**. O app não tem servidor nem chave: a IA usa só o Claude que o estudante já assina. Aberto dentro do Claude, o app usa a IA de lá (`claude.use('sample')`). Instalado no celular ou aberto no navegador, ele não pode entrar na conta do Claude (a Anthropic não permite isso a apps de terceiros), então leva a pergunta pronta para o app do Claude e recebe a resposta copiada ou compartilhada (`src/dados/ponteClaude.ts`, `src/componentes/PonteClaude.tsx` e, no Android, `PontePlugin.kt`). O código está em `src/dados/coruja.ts` e `src/telas/CorujaTela.tsx`.

## Revisão de fatos

As 1.027 frases com datas e números de História e Mundo foram conferidas em dezembro de 2026. As correções e as obras usadas ficam em `src/conteudo/revisao.ts` e aparecem no app em `#/fontes`; países, marcos e pessoas mostram o selo "Conferido".
