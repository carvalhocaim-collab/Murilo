// Trilha "Psicologia das relações": 8 aulas em 5 níveis, como no Templo.
// Nível 1 Vocabulário, 2 Mapa, 3 Argumento, 4 Crítica, 5 Autoria (exercícios escritos).
// Os cartões entram nas revisões (ids "r.ps.*", módulo "relacoes-psi").
// Conteúdo escrito pelo Claude a partir de pesquisas conhecidas, ainda a revisar.
import type { CartaoConteudo, Nivel } from '../conteudo';
import type { Selo } from './evidencia';
import { State } from 'ts-fsrs';
import type { EstadoCartao, Estados, SituacaoNivel } from './srs';

// Igual a firme() de srs.ts. Repetido aqui para não criar import circular com o conteúdo.
const firme = (e?: EstadoCartao) => !!e && e.card.state === State.Review && e.card.stability >= 14;

export const MODULO_PSI = 'relacoes-psi';

export type IdeiaPsi = { titulo: string; texto: string; selo: Selo; fonte: string };

export type AulaPsi = {
  id: string;
  nivel: 1 | 2 | 3 | 4;
  titulo: string;
  pergunta: string;
  texto: string[];
  ideias: IdeiaPsi[];
  naPratica: string;
  cartoes: { frente: string; verso: string }[];
};

export const NIVEIS_PSI: { nivel: Nivel; nome: string; foco: string }[] = [
  { nivel: 1, nome: 'Vocabulário', foco: 'As palavras e as ferramentas: como a psicologia sabe o que sabe, e o que é personalidade.' },
  { nivel: 2, nome: 'Mapa', foco: 'De onde vem o nosso jeito: apego e infância, o que pesa e o que não pesa.' },
  { nivel: 3, nome: 'Argumento', foco: 'O que as pesquisas mostram que aproxima e o que afasta as pessoas.' },
  { nivel: 4, nome: 'Crítica', foco: 'Os mitos populares e os limites do que dá para saber sobre o outro.' },
  { nivel: 5, nome: 'Autoria', foco: 'Aplicar tudo nas suas relações, por escrito, com a sua própria posição.' },
];

export const AULAS_PSI: AulaPsi[] = [
  {
    id: 'como-sabe',
    nivel: 1,
    titulo: 'Como a psicologia sabe o que sabe',
    pergunta: 'Se um livro diz que “a ciência provou”, como saber se é verdade?',
    texto: [
      'A psicologia estuda pessoas de verdade, e pessoas variam muito. Por isso ela quase nunca diz “sempre”. Ela diz “em média” e “tende a”. Um resultado vale para grupos, e serve como pista, não como regra, para cada pessoa.',
      'Muitos estudos mostram que duas coisas andam juntas (correlação), mas não qual causa qual. Casais que brigam menos são mais felizes, mas pode ser que a felicidade diminua as brigas, e não o contrário.',
      'Em 2015, um grupo de 270 pesquisadores tentou repetir 100 estudos famosos de psicologia. Só cerca de um terço deu o mesmo resultado. Isso ficou conhecido como a crise de replicação, e mudou a área: hoje se confia mais em resultados que se repetem em vários estudos e em grupos diferentes.',
      'É por isso que este app usa selos: Forte, Média, Fraca, Mito e Reflexão. Eles dizem o quanto cada ideia se sustenta, não se ela é bonita ou útil.',
    ],
    ideias: [
      { titulo: 'Correlação não é causa', texto: 'Duas coisas aparecerem juntas não mostra que uma causa a outra. Para isso são precisos experimentos ou estudos que acompanham as pessoas no tempo.', selo: 'forte', fonte: 'Princípio básico do método científico' },
      { titulo: 'A média não é você', texto: 'Um efeito médio pequeno pode ser grande para alguns e nulo para outros. Use os resultados como hipótese sobre você, e teste.', selo: 'forte', fonte: 'Princípio básico de estatística' },
      { titulo: 'Muitos estudos famosos não se repetiram', texto: 'Num grande projeto, só cerca de 36% dos estudos repetidos deram resultado parecido com o original.', selo: 'forte', fonte: 'Open Science Collaboration, Science, 2015' },
      { titulo: 'Livro de sucesso não é pesquisa', texto: 'Autoajuda pode ter boas ideias, mas vender bem não testa nada. Procure se o autor cita estudos, e se esses estudos se repetiram.', selo: 'forte', fonte: 'Consenso da área depois da crise de replicação' },
    ],
    naPratica: 'Quando ler uma dica sobre relações, pergunte: quantos estudos? com quem? se repetiu? É correlação ou experimento?',
    cartoes: [
      { frente: 'O que quer dizer “correlação não é causa”?', verso: 'Duas coisas aparecerem juntas não prova que uma causa a outra. Pode ser o contrário, ou uma terceira coisa causando as duas.' },
      { frente: 'O que foi a crise de replicação?', verso: 'A descoberta, por volta de 2015, de que muitos estudos famosos de psicologia não davam o mesmo resultado quando repetidos. Num projeto com 100 estudos, só cerca de um terço se repetiu.' },
      { frente: 'Por que um resultado “em média” não diz exatamente como você é?', verso: 'Porque a média junta pessoas diferentes. O efeito pode ser grande para uns e nulo para outros. Serve como hipótese, não como regra.' },
      { frente: 'Quais são os cinco selos de evidência do app?', verso: 'Forte (muitos estudos que se confirmam), Média (bons estudos, efeito pequeno ou dependente do contexto), Fraca (poucos estudos ou só casos), Mito (testado e não confirmado) e Reflexão (filosofia, não pesquisa).' },
    ],
  },
  {
    id: 'cinco-grandes',
    nivel: 1,
    titulo: 'Personalidade: os Cinco Grandes',
    pergunta: 'Dá para descrever o jeito de uma pessoa sem colocar ela numa caixa?',
    texto: [
      'O modelo mais aceito na psicologia científica descreve a personalidade em cinco escalas, chamadas de Cinco Grandes (Big Five): Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo (ou, ao contrário, Estabilidade emocional). Em inglês, as iniciais formam OCEAN.',
      'Cada pessoa tem um ponto em cada escala, e a maioria fica perto do meio. Por isso o modelo não fala em “tipos”: ninguém é só introvertido ou só extrovertido.',
      'Cerca de 40% das diferenças de personalidade entre as pessoas vêm dos genes. O resto vem das experiências, e boa parte delas acontece fora de casa: amigos, escola, acasos.',
      'A personalidade muda. A maioria das pessoas fica mais estável emocionalmente, mais responsável e mais amável entre os 20 e os 50 anos. E ela também muda com esforço: terapia e prática mudam traços em poucos meses, principalmente a estabilidade emocional.',
    ],
    ideias: [
      { titulo: 'Cinco escalas, não caixas', texto: 'Abertura (curiosidade), Conscienciosidade (organização e cumprir combinados), Extroversão (energia social), Amabilidade (cooperação e cuidado), Neuroticismo (facilidade de sentir ansiedade, raiva e tristeza).', selo: 'forte', fonte: 'McCrae e Costa; Goldberg, 1990' },
      { titulo: 'Cerca de 40% vem dos genes', texto: 'Estudos com gêmeos mostram que perto de 40% das diferenças vêm da genética. O ambiente da família em comum pesa menos do que se imagina.', selo: 'forte', fonte: 'Vukasović e Bratko, meta-análise, 2015' },
      { titulo: 'Ela muda com a idade', texto: 'Em média, as pessoas ficam mais estáveis, responsáveis e amáveis com os anos.', selo: 'forte', fonte: 'Roberts, Walton e Viechtbauer, 2006' },
      { titulo: 'Ela muda com esforço', texto: 'Uma revisão de 207 estudos achou mudanças em cerca de 24 semanas de intervenção, principalmente terapia. A maior mudança foi na estabilidade emocional.', selo: 'media', fonte: 'Roberts e colegas, 2017' },
      { titulo: 'O traço diz “tende a”, não “vai”', texto: 'A mesma pessoa varia muito de uma situação para outra. O traço prevê a média do comportamento ao longo do tempo, não o que ela fará amanhã.', selo: 'forte', fonte: 'Mischel, 1968; Fleeson, 2001' },
    ],
    naPratica: 'Saber que um amigo é mais reservado ajuda a escolher um convite menor e mais calmo. Mas pergunte antes de concluir: o traço é uma pista, não um destino.',
    cartoes: [
      { frente: 'Quais são os Cinco Grandes traços de personalidade?', verso: 'Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo (ou Estabilidade emocional).' },
      { frente: 'Por que o modelo dos Cinco Grandes não fala em “tipos”?', verso: 'Porque cada traço é uma escala e a maioria das pessoas fica perto do meio. Ninguém é só uma coisa.' },
      { frente: 'Quanto das diferenças de personalidade vem dos genes, mais ou menos?', verso: 'Cerca de 40%, segundo estudos com gêmeos (Vukasović e Bratko, 2015). O resto vem de experiências, muitas fora da família.' },
      { frente: 'A personalidade muda depois de adulto?', verso: 'Sim. Com a idade, em média ficamos mais estáveis, responsáveis e amáveis. E terapia ou prática mudam traços em poucos meses (Roberts e colegas, 2017).' },
      { frente: 'Saber o traço de alguém permite prever o que ele vai fazer amanhã?', verso: 'Não. O traço prevê a média ao longo do tempo. Numa situação concreta, a pessoa pode agir bem diferente (Mischel; Fleeson).' },
      { frente: 'O que mede o Neuroticismo?', verso: 'A facilidade de sentir emoções negativas, como ansiedade, raiva e tristeza. O contrário é a Estabilidade emocional.' },
    ],
  },
  {
    id: 'apego',
    nivel: 2,
    titulo: 'Apego: Bowlby e Ainsworth',
    pergunta: 'O jeito como fomos cuidados quando bebês ainda aparece nas nossas relações?',
    texto: [
      'O psiquiatra John Bowlby propôs, nos anos 1950 e 1960, que o bebê nasce preparado para buscar proteção de quem cuida dele. Com o tempo, ele forma um “modelo” de como os outros respondem quando ele precisa: se vêm, se demoram ou se rejeitam.',
      'Mary Ainsworth criou um teste com bebês de um ano, a Situação Estranha (1978): a mãe sai da sala por alguns minutos e volta. A maioria dos bebês chorava e se acalmava quando ela voltava (apego seguro). Outros pareciam não ligar (evitativo) ou não se acalmavam (ansioso).',
      'Nos anos 1980, Cindy Hazan e Phillip Shaver mostraram que adultos também têm jeitos parecidos nas relações amorosas. Hoje a pesquisa mede o apego adulto em duas escalas, e não em tipos: Ansiedade (medo de ser abandonado, precisar de confirmação) e Evitação (desconforto com proximidade, preferir não depender de ninguém).',
      'O apego do bebê se parece só moderadamente com o do adulto. Ele muda com relações novas, terapia e acontecimentos importantes, e uma pessoa pode ser mais segura com um amigo e mais ansiosa com um namorado.',
    ],
    ideias: [
      { titulo: 'Bebês buscam uma base segura', texto: 'Quem é cuidado com respostas previsíveis tende a explorar mais o mundo e a se acalmar com mais facilidade.', selo: 'forte', fonte: 'Bowlby, 1969; Ainsworth e colegas, 1978' },
      { titulo: 'Duas escalas: ansiedade e evitação', texto: 'Nos adultos, o apego se mede melhor em duas escalas contínuas do que em tipos.', selo: 'forte', fonte: 'Brennan, Clark e Shaver, 1998; Fraley e colegas, 2015' },
      { titulo: 'A infância pesa, mas não decide', texto: 'A ligação entre o apego do bebê e o do adulto é moderada, perto de 0,39 numa escala de 0 a 1.', selo: 'media', fonte: 'Fraley, meta-análise, 2002' },
      { titulo: 'Muda de relação para relação', texto: 'A mesma pessoa pode ter apego diferente com a mãe, com o pai, com um amigo e com um amor.', selo: 'forte', fonte: 'Fraley, Heffernan, Vicary e Brumbaugh, 2011' },
      { titulo: 'Rótulos de internet simplificam demais', texto: '“Sou ansioso, ele é evitativo” vira desculpa ou sentença. As escalas mostram tendências, não identidades.', selo: 'forte', fonte: 'Fraley e Spieker, 2003' },
    ],
    naPratica: 'Notar “quando ela demora a responder eu fico ansioso” é útil. Concluir “eu sou ansioso e pronto” não é. A tendência pode mudar com relações seguras e prática.',
    cartoes: [
      { frente: 'O que é um “modelo” de apego, segundo Bowlby?', verso: 'A expectativa, formada desde bebê, de como os outros respondem quando precisamos deles: se vêm, se demoram ou se rejeitam.' },
      { frente: 'O que era a Situação Estranha de Mary Ainsworth?', verso: 'Um teste com bebês de um ano: a mãe sai da sala e volta. A reação na volta indicava o tipo de apego (seguro, evitativo ou ansioso).' },
      { frente: 'Quais são as duas escalas do apego adulto?', verso: 'Ansiedade (medo de ser abandonado) e Evitação (desconforto com proximidade e com depender de alguém).' },
      { frente: 'O apego do bebê decide o apego do adulto?', verso: 'Não. A ligação é moderada, perto de 0,39 (Fraley, 2002). O apego muda com novas relações, terapia e acontecimentos.' },
      { frente: 'Uma pessoa tem o mesmo apego com todo mundo?', verso: 'Não necessariamente. Ela pode ser mais segura com um amigo e mais ansiosa com um amor (Fraley e colegas, 2011).' },
    ],
  },
  {
    id: 'infancia',
    nivel: 2,
    titulo: 'Infância: o que pesa e o que não pesa',
    pergunta: 'A gente é o que os pais fizeram da gente?',
    texto: [
      'É comum ouvir que a personalidade se forma até os 7 anos e depois não muda. Essa ideia vem de leituras antigas de Freud e de frases populares. Os estudos que acompanham pessoas por décadas mostram outra coisa: mudança em todas as idades.',
      'Estudos com gêmeos e com filhos adotivos mostram um resultado que surpreende: o ambiente que irmãos dividem em casa explica pouco da personalidade adulta. Pesam mais os genes e as experiências que cada um vive de um jeito único, inclusive fora de casa.',
      'Isso não quer dizer que a infância não importe. Situações graves, como abuso, negligência e violência em casa, aumentam bastante o risco de problemas de saúde mental e de relacionamento. Isso é sólido.',
      'Mas risco é uma estatística de grupo. Muita gente que passou por isso constrói relações boas. Um fator que aparece muito nas histórias de quem se recuperou é ter tido ao menos um adulto de confiança em algum momento.',
    ],
    ideias: [
      { titulo: '“Tudo se decide até os 7 anos”', texto: 'Não se sustenta. A personalidade continua mudando na adolescência, na vida adulta e na velhice.', selo: 'mito', fonte: 'Roberts e Mroczek, 2008' },
      { titulo: 'O ambiente dividido em casa pesa pouco', texto: 'Para a personalidade adulta, o que irmãos dividem em casa explica pouco. Genes e experiências próprias de cada um explicam mais.', selo: 'forte', fonte: 'Polderman e colegas, 2015; Plomin, 2011' },
      { titulo: 'Adversidade grave aumenta o risco', texto: 'Abuso, negligência e violência na infância estão ligados a mais problemas de saúde e de relação na vida adulta.', selo: 'forte', fonte: 'Felitti e colegas, estudo ACE, 1998' },
      { titulo: 'Risco não é destino', texto: 'A maioria das pessoas com infância difícil não segue o caminho previsto pelo risco. Um adulto de confiança aparece muito nas histórias de recuperação.', selo: 'media', fonte: 'Werner e Smith, estudo de Kauai (1955 a 1995); Masten, 2001' },
      { titulo: 'Entender a própria história ajuda', texto: 'Adultos que conseguem contar a própria infância com coerência, mesmo difícil, tendem a criar filhos com apego mais seguro.', selo: 'media', fonte: 'Main e colegas, Entrevista de Apego Adulto; Roisman e colegas, 2002' },
    ],
    naPratica: 'Saber da infância de alguém ajuda a ter paciência, não a prever o que ele vai fazer. E pensar na sua própria infância ajuda a notar seus padrões sem virar sentença.',
    cartoes: [
      { frente: 'É verdade que a personalidade se forma até os 7 anos e depois não muda?', verso: 'Não. É mito. Estudos de longo prazo mostram mudança em todas as idades (Roberts e Mroczek, 2008).' },
      { frente: 'O que os estudos com gêmeos e adotados mostram sobre o ambiente de casa?', verso: 'Que o ambiente dividido entre irmãos explica pouco da personalidade adulta. Pesam mais os genes e as experiências próprias de cada um.' },
      { frente: 'O que o estudo ACE mostrou?', verso: 'Que abuso, negligência e violência na infância aumentam o risco de problemas de saúde e de relação na vida adulta (Felitti e colegas, 1998).' },
      { frente: 'Risco aumentado quer dizer destino?', verso: 'Não. É uma estatística de grupo. Muita gente com infância difícil tem relações boas; ter um adulto de confiança aparece muito nessas histórias.' },
      { frente: 'Para que serve, então, conhecer a infância de alguém?', verso: 'Para ter paciência e entender reações, não para prever ou rotular a pessoa.' },
    ],
  },
  {
    id: 'aproximar',
    nivel: 3,
    titulo: 'O que aproxima as pessoas',
    pergunta: 'O que faz alguém se sentir perto de você?',
    texto: [
      'Um estudo de 2020 juntou 43 pesquisas e mais de 11 mil casais para descobrir o que melhor prevê uma relação boa. A personalidade de cada um explicou pouco. O que mais pesou foi como a pessoa vê a relação: sentir que o outro está comprometido, sentir-se valorizada e ter pouco conflito.',
      'O centro disso tem nome: responsividade. É a pessoa sentir que você entende o que ela diz, se importa com ela e valoriza quem ela é. Não basta sentir; a outra pessoa precisa perceber.',
      'Outras pesquisas mostram caminhos práticos: contar coisas pessoais aos poucos e dos dois lados, comemorar com entusiasmo as boas notícias do outro e passar tempo junto conversando e se divertindo.',
      'E uma boa notícia para quem tem medo de conversar: depois de uma conversa, as pessoas costumam gostar mais de nós do que imaginamos.',
    ],
    ideias: [
      { titulo: 'A visão da relação pesa mais que a personalidade', texto: 'Sentir o compromisso do outro e sentir-se valorizado previram a qualidade da relação melhor do que os traços de cada um.', selo: 'forte', fonte: 'Joel e colegas, PNAS, 2020' },
      { titulo: 'Responsividade', texto: 'Sentir-se entendido, cuidado e valorizado é o centro da proximidade.', selo: 'forte', fonte: 'Reis e Shaver, 1988; Reis e Clark, 2013' },
      { titulo: 'Abrir-se aos poucos, dos dois lados', texto: 'Quem se abre é visto com mais simpatia, e quem recebe a confidência também passa a gostar mais.', selo: 'forte', fonte: 'Collins e Miller, meta-análise, 1994; Aron e colegas, 1997' },
      { titulo: 'Comemorar as boas notícias', texto: 'Responder com interesse ativo quando o outro conta algo bom fortalece a relação.', selo: 'forte', fonte: 'Gable e colegas, 2004' },
      { titulo: 'Gostam mais de nós do que achamos', texto: 'Depois de conversas com desconhecidos, as pessoas subestimaram o quanto o outro gostou delas.', selo: 'media', fonte: 'Boothby, Cooney, Sandstrom e Clark, 2018' },
    ],
    naPratica: 'Na próxima conversa, repita com suas palavras o que a pessoa contou e pergunte um detalhe. Isso é responsividade na prática.',
    cartoes: [
      { frente: 'O que é responsividade numa relação?', verso: 'A pessoa sentir que você a entende, se importa com ela e valoriza quem ela é (Reis e Shaver).' },
      { frente: 'Segundo Joel e colegas (2020), o que prevê melhor uma relação boa: a personalidade ou a visão da relação?', verso: 'A visão da relação: sentir o compromisso do outro, sentir-se valorizado e ter pouco conflito. A personalidade explicou pouco.' },
      { frente: 'O que acontece quando alguém se abre com você, segundo as pesquisas?', verso: 'Quem se abre costuma ser visto com mais simpatia, e quem recebe a confidência também passa a gostar mais (Collins e Miller, 1994).' },
      { frente: 'O que é o “liking gap”?', verso: 'A tendência a subestimar o quanto a outra pessoa gostou de nós depois de uma conversa (Boothby e colegas, 2018).' },
      { frente: 'Como mostrar responsividade numa conversa, na prática?', verso: 'Repetir com suas palavras o que a pessoa disse, perguntar um detalhe e mostrar que aquilo importa para você.' },
    ],
  },
  {
    id: 'conflito',
    nivel: 3,
    titulo: 'Conflito e reparo',
    pergunta: 'Brigar faz mal para a relação, ou depende de como se briga?',
    texto: [
      'Toda relação próxima tem conflito. A pesquisa mostra que o que pesa é o jeito de brigar e de fazer as pazes, não brigar ou não brigar.',
      'John Gottman observou casais discutindo em laboratório e acompanhou quem se separou. Quatro atitudes apareceram com frequência antes da separação: crítica ao caráter (“você é egoísta”), desprezo (deboche, revirar os olhos), defensividade e silêncio de pedra (se fechar e parar de responder). O desprezo foi o pior sinal.',
      'Outro padrão bem estudado é o “cobra e foge”: um cobra cada vez mais, o outro se afasta cada vez mais, e os dois se sentem pior. Quebrar o ciclo pede que um dos dois mude o próprio passo.',
      'O reparo, como uma piada, um toque ou um “desculpa, exagerei” no meio da briga, evita que ela cresça. E um exercício simples de escrita, de ver a briga pelos olhos de alguém neutro, protegeu casais por um ano num experimento.',
    ],
    ideias: [
      { titulo: 'Os “quatro cavaleiros”', texto: 'Crítica ao caráter, desprezo, defensividade e silêncio de pedra apareceram antes de separações. Reclame do fato, não da pessoa.', selo: 'media', fonte: 'Gottman, 1994' },
      { titulo: 'O padrão “cobra e foge”', texto: 'Quando um cobra e o outro se afasta, os dois ficam mais insatisfeitos. É um dos padrões mais estudados.', selo: 'forte', fonte: 'Christensen e Heavey, 1990; Schrodt e colegas, meta-análise, 2014' },
      { titulo: 'Tentativas de reparo', texto: 'Gestos que baixam a tensão no meio do conflito ajudam a briga a não crescer.', selo: 'media', fonte: 'Gottman, pesquisa sobre tentativas de reparo' },
      { titulo: 'Olhar a briga de fora', texto: 'Casais que escreveram por 21 minutos, três vezes num ano, como alguém neutro veria as brigas, mantiveram a satisfação.', selo: 'media', fonte: 'Finkel e colegas, 2013' },
      { titulo: 'A “regra dos 5 para 1” como número exato', texto: 'A ideia de ter muito mais gestos bons que ruins vale; o número 5 vem de observação e não é uma lei.', selo: 'fraca', fonte: 'Gottman e Levenson, 1992' },
    ],
    naPratica: 'Na próxima discussão, troque “você é…” por “quando aconteceu tal coisa, eu me senti…”. E se perceber que está se fechando, diga que precisa de uma pausa e marque a volta.',
    cartoes: [
      { frente: 'Quais são os “quatro cavaleiros” de Gottman?', verso: 'Crítica ao caráter, desprezo, defensividade e silêncio de pedra. O desprezo foi o pior sinal.' },
      { frente: 'Qual a diferença entre reclamar e criticar, para Gottman?', verso: 'Reclamar fala do fato (“você esqueceu de ligar”). Criticar ataca o caráter (“você é egoísta”).' },
      { frente: 'O que é o padrão “cobra e foge”?', verso: 'Um cobra cada vez mais e o outro se afasta cada vez mais. Deixa os dois insatisfeitos (Christensen; Schrodt, 2014).' },
      { frente: 'O que é uma tentativa de reparo?', verso: 'Um gesto no meio da briga que baixa a tensão: uma piada, um toque, um “desculpa, exagerei”.' },
      { frente: 'A “regra dos 5 para 1” é uma lei?', verso: 'Não. A ideia de ter muito mais gestos bons que ruins vale, mas o número exato é fraco como regra.' },
    ],
  },
  {
    id: 'mitos',
    nivel: 4,
    titulo: 'Mitos sobre pessoas e relações',
    pergunta: 'Quais ideias populares sobre personalidade não se sustentam?',
    texto: [
      'Algumas ideias sobre pessoas são tão repetidas que parecem ciência. Algumas foram testadas e falharam; outras nunca foram testadas direito.',
      'O Myers-Briggs (MBTI) coloca as pessoas em 16 tipos, mas a maioria fica no meio das escalas, muita gente muda de tipo quando refaz o teste semanas depois, e ele prevê pouco o comportamento.',
      'As “cinco linguagens do amor” são muito populares, mas uma revisão de 2024 achou pouca evidência de que cada pessoa tem uma linguagem principal, ou de que combinar as linguagens melhore a relação. Todas as formas de carinho parecem importar.',
      'Também não se sustentam: “opostos se atraem” (pessoas tendem a se aproximar de quem é parecido em valores e atitudes), “93% da comunicação é corpo e tom” (vem de um estudo com palavras soltas que o próprio autor diz que não vale para conversas) e “dá para pegar mentira pela linguagem corporal” (as pessoas acertam pouco acima do acaso).',
    ],
    ideias: [
      { titulo: 'Myers-Briggs (16 tipos)', texto: 'Divide em caixas um traço que é contínuo, muda de resultado em testes repetidos e prevê pouco.', selo: 'mito', fonte: 'Pittenger, 1993; Grant, 2013' },
      { titulo: 'Cinco linguagens do amor', texto: 'Pouca evidência de uma linguagem principal ou de que combinar linguagens ajude. Todas as formas de carinho importam.', selo: 'fraca', fonte: 'Impett, Park e Muise, 2024' },
      { titulo: '“Opostos se atraem”', texto: 'Na média, a atração é maior entre pessoas parecidas em valores e atitudes.', selo: 'mito', fonte: 'Montoya, Horton e Kirchner, meta-análise, 2008' },
      { titulo: '“93% da comunicação não é verbal”', texto: 'O número vem de estudos dos anos 1960 com palavras soltas. O próprio Mehrabian diz que não vale para conversas em geral.', selo: 'mito', fonte: 'Mehrabian, 1967 e 1971' },
      { titulo: 'Detectar mentira pelo corpo', texto: 'Em 206 estudos, as pessoas acertaram 54% das vezes, quase o mesmo que chutar.', selo: 'mito', fonte: 'Bond e DePaulo, meta-análise, 2006' },
      { titulo: 'Diagnosticar “narcisista” ou “tóxico” de longe', texto: 'Transtorno de personalidade só se diagnostica com avaliação profissional. Rótulos de internet atrapalham mais do que ajudam.', selo: 'mito', fonte: 'Critérios do DSM-5; consenso clínico' },
    ],
    naPratica: 'Quando uma ideia sobre pessoas for simples demais (“todo X faz Y”), desconfie e procure a fonte.',
    cartoes: [
      { frente: 'Por que o Myers-Briggs (MBTI) tem pouca base?', verso: 'Divide em caixas um traço contínuo, muita gente muda de tipo ao refazer o teste e ele prevê pouco o comportamento.' },
      { frente: 'O que a revisão de Impett (2024) disse sobre as linguagens do amor?', verso: 'Pouca evidência de que cada pessoa tem uma linguagem principal ou de que combiná-las melhore a relação. Todas as formas de carinho importam.' },
      { frente: '“Opostos se atraem” é verdade?', verso: 'Não, na média. A atração é maior entre pessoas parecidas em valores e atitudes (Montoya e colegas, 2008).' },
      { frente: 'De onde vem o “93% da comunicação é não verbal” e por que é mito?', verso: 'De estudos de Mehrabian com palavras soltas. Ele mesmo diz que não vale para conversas em geral.' },
      { frente: 'Dá para pegar mentira pela linguagem corporal?', verso: 'Quase não. Em 206 estudos, as pessoas acertaram 54% das vezes (Bond e DePaulo, 2006).' },
    ],
  },
  {
    id: 'entender',
    nivel: 4,
    titulo: 'Entender não é controlar',
    pergunta: 'Conhecer bem uma pessoa dá controle sobre a situação?',
    texto: [
      'Conhecer alguém ajuda a se preparar: saber o que a pessoa gosta, do que tem medo, como prefere ser apoiada. Mas a pesquisa mostra limites. Tentar se colocar no lugar do outro quase não melhora o acerto sobre o que ele pensa. O que melhora é perguntar e ouvir.',
      'Usar o que se sabe para conseguir algo contra o interesse do outro tem nome na psicologia: maquiavelismo. Pessoas com esse estilo costumam ter relações piores e menos duradouras.',
      'O controle que funciona é o de si mesmo. Reinterpretar a situação (“ele não respondeu porque está ocupado, não porque me despreza”) costuma ajudar mais do que engolir a emoção, que deixa a conversa mais tensa até para o outro.',
      'E o que esperamos do outro muda como agimos com ele. Quem espera rejeição tende a reagir na defensiva e acaba provocando a rejeição que temia.',
    ],
    ideias: [
      { titulo: 'Perguntar vence adivinhar', texto: 'Em 25 experimentos, imaginar o ponto de vista do outro quase não melhorou o acerto. Perguntar melhorou.', selo: 'forte', fonte: 'Eyal, Steffel e Epley, 2018' },
      { titulo: 'Manipular afasta', texto: 'Pessoas com traços maquiavélicos relatam relações menos satisfatórias e menos compromisso.', selo: 'media', fonte: 'Pesquisas sobre a “tríade sombria”; Jonason e colegas' },
      { titulo: 'Reinterpretar ajuda mais que engolir', texto: 'Quem costuma reinterpretar as situações tem mais bem-estar e relações melhores; quem costuma engolir a emoção, o contrário.', selo: 'forte', fonte: 'Gross e John, 2003' },
      { titulo: 'Engolir a emoção pesa no outro', texto: 'Num experimento, quando uma pessoa escondia as emoções, a parceira de conversa ficava mais tensa e gostava menos dela.', selo: 'media', fonte: 'Butler e colegas, 2003' },
      { titulo: 'Esperar rejeição pode provocá-la', texto: 'Pessoas muito sensíveis à rejeição reagiram com mais hostilidade em conflitos, e os parceiros ficaram mais insatisfeitos.', selo: 'media', fonte: 'Downey e Feldman, 1996; Downey e colegas, 1998' },
    ],
    naPratica: 'Antes de uma conversa difícil, troque “como faço ele concordar” por “o que eu quero entender, e como quero reagir se eu ficar com raiva”.',
    cartoes: [
      { frente: 'Imaginar o ponto de vista do outro melhora o acerto sobre o que ele pensa?', verso: 'Quase nada. Perguntar e ouvir melhora (Eyal, Steffel e Epley, 2018).' },
      { frente: 'O que é maquiavelismo, e como ele afeta as relações?', verso: 'Usar os outros para conseguir o que quer. Está ligado a relações menos satisfatórias e menos duradouras.' },
      { frente: 'O que funciona melhor para lidar com a própria raiva numa relação: reinterpretar ou engolir?', verso: 'Reinterpretar. Engolir a emoção está ligado a menos bem-estar e deixa até o outro mais tenso (Gross e John, 2003; Butler e colegas, 2003).' },
      { frente: 'Como a sensibilidade à rejeição pode provocar rejeição?', verso: 'Quem espera ser rejeitado tende a reagir na defensiva ou com hostilidade, o que afasta o outro (Downey e Feldman, 1996).' },
      { frente: 'Qual é o “controle” que funciona numa relação?', verso: 'O controle de si mesmo: escolher como reagir, perguntar em vez de supor e baixar a tensão quando ela sobe.' },
    ],
  },
];

/** Nível 5: exercícios escritos, guardados como versões datadas. */
export const EXERCICIOS_PSI: { titulo: string; enunciado: string }[] = [
  {
    titulo: 'Um padrão meu',
    enunciado: 'Descreva um padrão seu nas relações (por exemplo, como você reage quando alguém demora a responder ou quando é criticado). Separe o que você sabe do que você supõe sobre de onde ele vem. Use as escalas de apego e de personalidade, se já fez o “Me conhecer”.',
  },
  {
    titulo: 'Hipóteses sobre alguém',
    enunciado: 'Escolha uma pessoa da sua lista. Escreva duas hipóteses sobre o jeito dela, cada uma com o fato que te fez pensar isso e uma pergunta que você poderia fazer para confirmar.',
  },
  {
    titulo: 'Uma briga, de fora',
    enunciado: 'Conte uma discussão recente como alguém neutro contaria. O que foi reclamação do fato e o que foi crítica ao caráter? Teve reparo? Como você faria diferente?',
  },
  {
    titulo: 'Um mito em que eu acreditava',
    enunciado: 'Escolha uma ideia popular sobre pessoas ou relações em que você acreditava. Diga o que a pesquisa mostra e o que, mesmo assim, ainda pode ter de útil nela.',
  },
];

export const CARTOES_PSI: CartaoConteudo[] = AULAS_PSI.flatMap((a) =>
  a.cartoes.map((c, i) => ({ id: `r.ps.${a.id}-${i + 1}`, modulo: MODULO_PSI, nivel: a.nivel as Nivel, frente: c.frente, verso: c.verso })),
);

export const aulaPsiPorId = new Map(AULAS_PSI.map((a) => [a.id, a]));
export const cartoesDaAulaPsi = (id: string) => CARTOES_PSI.filter((c) => c.id.startsWith(`r.ps.${id}-`));

/**
 * Mesmas regras do Templo:
 * - o nível 1 está sempre aberto;
 * - o nível seguinte abre quando todos os cartões do anterior foram estudados uma vez;
 * - um nível fica de pé quando todos os seus cartões estão firmes;
 * - o nível 5 pede os exercícios escritos e os níveis 1 a 4 de pé.
 */
export function situacaoPsi(estados: Estados, exerciciosFeitos: number): SituacaoNivel[] {
  const out: SituacaoNivel[] = [];
  let liberado = true;
  for (const nivel of [1, 2, 3, 4] as Nivel[]) {
    const cs = CARTOES_PSI.filter((c) => c.nivel === nivel);
    const introduzidos = cs.filter((c) => estados.has(c.id)).length;
    const firmes = cs.filter((c) => firme(estados.get(c.id))).length;
    out.push({
      nivel, liberado, total: cs.length, introduzidos, firmes,
      progresso: cs.length ? firmes / cs.length : 1,
      erguido: cs.length > 0 && firmes === cs.length,
    });
    liberado = liberado && introduzidos === cs.length;
  }
  const total = EXERCICIOS_PSI.length;
  const feitos = Math.min(exerciciosFeitos, total);
  out.push({
    nivel: 5, liberado, total, introduzidos: feitos, firmes: feitos,
    progresso: total ? feitos / total : 1,
    erguido: out.every((s) => s.erguido) && feitos === total,
  });
  return out;
}
