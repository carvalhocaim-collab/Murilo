// Trilha de Relações: lições curtas, como no Duolingo. Fase 1: os trechos Ler e Falar.
// Fase 2: os trechos Cuidar e Consertar.
// Cada lição: uma ideia, um exemplo, uma pergunta com explicação, uma prática e um cartão para as revisões.

import type { CartaoConteudo } from '../conteudo';
import type { Selo } from './evidencia';

export const MODULO_TRILHA_REL = 'relacoes-trilha';

export type Trecho = 'ler' | 'falar' | 'cuidar' | 'consertar';
export const TRECHOS: { id: Trecho; nome: string; sub: string }[] = [
  { id: 'ler', nome: 'Ler', sub: 'Entender as pessoas sem adivinhar' },
  { id: 'falar', nome: 'Falar', sub: 'Conversas que aproximam' },
  { id: 'cuidar', nome: 'Cuidar', sub: 'Manter as pessoas perto' },
  { id: 'consertar', nome: 'Consertar', sub: 'Brigar melhor e fazer as pazes' },
];

export type LicaoRel = {
  id: string;
  trecho: Trecho;
  titulo: string;
  ideia: string[];
  exemplo: string;
  pergunta: { enunciado: string; opcoes: string[]; certa: number; porque: string };
  pratica: string;
  /** Onde, no app, fazer a prática. */
  ferramenta?: string;
  cartao: { frente: string; verso: string };
  selo: Selo;
  fonte: string;
};

export const LICOES_REL: LicaoRel[] = [
  {
    id: 'ler-perguntar', trecho: 'ler', titulo: 'Perguntar vence adivinhar',
    ideia: [
      'A gente acha que entende o outro se “se colocar no lugar dele”. Em 25 experimentos, isso quase não melhorou o acerto.',
      'O que melhorou foi perguntar e ouvir a resposta. Os pesquisadores chamam isso de “obter a perspectiva”, em vez de imaginá-la.',
    ],
    exemplo: 'Em vez de pensar “ela deve estar brava porque não respondeu”, pergunte: “tá tudo bem? Fiquei sem saber se te chateei.”',
    pergunta: {
      enunciado: 'Você quer saber se a Ana gostou do presente. O que dá a resposta mais confiável?',
      opcoes: ['Imaginar como você se sentiria no lugar dela', 'Perguntar de um jeito leve o que ela achou', 'Reparar na expressão do rosto dela na hora'],
      certa: 1,
      porque: 'Imaginar e olhar o rosto erram muito. Perguntar, com leveza, é o que mais acerta (Eyal, Steffel e Epley, 2018).',
    },
    pratica: 'Hoje, troque um “acho que ela…” por uma pergunta.',
    cartao: { frente: 'Imaginar o ponto de vista do outro ou perguntar: o que acerta mais?', verso: 'Perguntar. Imaginar quase não melhora o acerto (Eyal, Steffel e Epley, 2018).' },
    selo: 'forte', fonte: 'Eyal, Steffel e Epley, 2018',
  },
  {
    id: 'ler-pistas', trecho: 'ler', titulo: 'Pistas que contam',
    ideia: [
      'Para acertar sobre alguém, quatro coisas precisam acontecer: a pista tem que ter a ver com o traço, estar à vista, ser notada por você e ser bem interpretada.',
      'Por isso você conhece melhor quem vê em situações diferentes: na escola, com a família, sob pressão, se divertindo. Cada lugar mostra pistas novas.',
    ],
    exemplo: 'Você só vê a Bia em grupo e acha que ela é calada. A dois, num lugar tranquilo, pode aparecer outra pessoa.',
    pergunta: {
      enunciado: 'O que mais ajuda a conhecer a personalidade de alguém?',
      opcoes: ['Ver a pessoa em situações variadas', 'Olhar as fotos que ela posta', 'Confiar na primeira impressão'],
      certa: 0,
      porque: 'Situações variadas trazem mais pistas relevantes. Fotos mostram só o que a pessoa escolhe mostrar (Funder, Modelo de Precisão Realista).',
    },
    pratica: 'No Retrato de alguém, anote uma pista: algo que você viu e que sustenta uma impressão.',
    cartao: { frente: 'Quais são os quatro passos para acertar sobre alguém (Funder)?', verso: 'A pista precisa ser relevante, estar à vista, ser notada e ser bem usada.' },
    selo: 'forte', fonte: 'Funder, 1995 e 2012',
  },
  {
    id: 'ler-voz', trecho: 'ler', titulo: 'A voz diz mais que o rosto',
    ideia: [
      'Em cinco experimentos, quem só ouvia a pessoa acertou mais as emoções dela do que quem ouvia e via.',
      'O rosto distrai e pode ser controlado. O tom de voz deixa escapar mais. Para assunto de sentimento, uma ligação ou um áudio vale mais que texto.',
    ],
    exemplo: 'O “tô bem” por escrito não diz quase nada. No áudio, dá para ouvir se é um “tô bem” cansado.',
    pergunta: {
      enunciado: 'Você quer saber como seu amigo está depois de uma semana difícil. Qual canal ajuda mais a entender?',
      opcoes: ['Mensagem de texto', 'Uma ligação ou um áudio', 'Reagir ao story dele'],
      certa: 1,
      porque: 'A voz carrega mais pistas de emoção que o texto, e até que o rosto (Kraus, 2017).',
    },
    pratica: 'Esta semana, troque uma conversa importante por texto por uma ligação ou um áudio.',
    cartao: { frente: 'Para perceber a emoção de alguém, o que ajuda mais: ver o rosto ou ouvir a voz?', verso: 'Ouvir a voz. Só com a voz, as pessoas acertaram mais as emoções (Kraus, 2017).' },
    selo: 'media', fonte: 'Kraus, 2017',
  },
  {
    id: 'ler-rosto', trecho: 'ler', titulo: 'Rosto não é placa',
    ideia: [
      'Uma cara fechada pode ser raiva, cansaço, concentração ou só o jeito da pessoa. Cada pessoa e cada cultura mostram as emoções de um jeito.',
      'E detectar mentira pelo corpo não funciona: em 206 estudos, as pessoas acertaram 54% das vezes, quase o mesmo que chutar.',
    ],
    exemplo: 'Ela cruzou os braços. Pode ser frio. Leia o contexto e, se importar, pergunte.',
    pergunta: {
      enunciado: 'Um vídeo diz que dá para saber se alguém mente pelas “microexpressões”. O que a pesquisa diz?',
      opcoes: ['Funciona com treino', 'Funciona só com especialistas', 'As pessoas acertam quase como no chute'],
      certa: 2,
      porque: 'Em 206 estudos, o acerto médio foi de 54% (Bond e DePaulo, 2006). O rosto não é um leitor de emoções (Barrett e colegas, 2019).',
    },
    pratica: 'Da próxima vez que achar que alguém está bravo pela cara, procure outra explicação antes de reagir.',
    cartao: { frente: 'Dá para saber se alguém mente pelo corpo ou pelo rosto?', verso: 'Não de forma confiável: 54% de acerto, perto do chute (Bond e DePaulo, 2006).' },
    selo: 'forte', fonte: 'Barrett e colegas, 2019; Bond e DePaulo, 2006',
  },
  {
    id: 'ler-lacuna', trecho: 'ler', titulo: 'Gostam mais de você do que você acha',
    ideia: [
      'Depois de uma conversa, as pessoas acham que o outro gostou menos delas do que gostou de verdade. Os pesquisadores chamaram isso de “lacuna do gostar”.',
      'Isso faz a gente procurar menos os outros e ler um silêncio como rejeição.',
    ],
    exemplo: 'Você acha que falou demais e que a Ana achou chato. É provável que ela tenha gostado mais do que você imagina.',
    pergunta: {
      enunciado: 'Depois de conversar com alguém novo, você tende a…',
      opcoes: ['Achar que a pessoa gostou mais de você do que gostou', 'Achar que a pessoa gostou menos de você do que gostou', 'Acertar bem o quanto ela gostou'],
      certa: 1,
      porque: 'Em vários estudos, as pessoas subestimaram o quanto o outro gostou delas (Boothby, Cooney, Sandstrom e Clark, 2018).',
    },
    pratica: 'Mande hoje aquela mensagem que você deixou de mandar por achar que ia incomodar.',
    cartao: { frente: 'O que é a “lacuna do gostar”?', verso: 'Achar que o outro gostou menos de nós do que gostou de verdade (Boothby e colegas, 2018).' },
    selo: 'media', fonte: 'Boothby, Cooney, Sandstrom e Clark, 2018',
  },
  {
    id: 'ler-prever', trecho: 'ler', titulo: 'Prever e conferir',
    ideia: [
      'Entender os outros é uma habilidade, e habilidades melhoram com retorno. Em estudos de “precisão empática”, quem recebia a resposta certa depois de cada tentativa foi acertando mais.',
      'No app, isso vira um jogo: antes de conversar, você anota o que acha que a pessoa vai dizer. Depois, confere.',
    ],
    exemplo: 'Previsão: “a Bia vai querer ficar em casa no sábado”. Resposta dela: “quero sair para um lugar calmo”. Quase acertou.',
    pergunta: {
      enunciado: 'O que mais treina a capacidade de entender o que os outros pensam e sentem?',
      opcoes: ['Ler sobre linguagem corporal', 'Prever e depois saber se acertou', 'Fazer testes de personalidade'],
      certa: 1,
      porque: 'Retorno sobre os próprios acertos melhorou a precisão empática nos estudos de Ickes e colegas.',
    },
    pratica: 'Abra a ficha de alguém, aba Conversas, e faça a primeira previsão.',
    cartao: { frente: 'Como se treina a precisão empática?', verso: 'Prevendo o que o outro pensa e recebendo retorno sobre o acerto (Ickes e colegas).' },
    selo: 'media', fonte: 'Ickes, pesquisas sobre precisão empática',
  },
  {
    id: 'falar-tres', trecho: 'falar', titulo: 'Três tipos de conversa',
    ideia: [
      'Toda conversa mistura três perguntas: o que vamos fazer (prática), como estamos nos sentindo (emocional) e quem somos nós (social).',
      'A conversa dá errado quando cada um está numa: você dá solução e ela só queria desabafar. Uma pergunta resolve: “você quer ajuda ou quer desabafar?”',
    ],
    exemplo: 'Ela conta que brigou com a mãe. Antes de dizer o que fazer, pergunte: “quer que eu te ajude a pensar ou só quer falar?”',
    pergunta: {
      enunciado: 'Sua amiga diz: “hoje foi horrível”. Qual é a melhor primeira resposta?',
      opcoes: ['“Você devia ter falado com o professor.”', '“Nossa. Quer me contar o que aconteceu?”', '“Comigo também foi ruim.”'],
      certa: 1,
      porque: 'Primeiro descubra em que conversa ela está. Conselho cedo responde a uma conversa prática que talvez ela não queira (Duhigg, 2024).',
    },
    pratica: 'Na próxima vez que alguém desabafar, pergunte: “quer ajuda ou quer desabafar?”',
    cartao: { frente: 'Quais são os três tipos de conversa, segundo Duhigg?', verso: 'Prática (o que fazer), emocional (o que sentimos) e social (quem somos). Descubra em qual o outro está.' },
    selo: 'media', fonte: 'Duhigg, Supercomunicadores, 2024 (divulgação)',
  },
  {
    id: 'falar-continuar', trecho: 'falar', titulo: 'A pergunta de continuação',
    ideia: [
      'Quem faz mais perguntas é visto como mais simpático. O tipo que mais conta é a pergunta que segue o que a pessoa acabou de dizer.',
      'Ela mostra que você ouviu. Trocar de assunto com outra pergunta não tem o mesmo efeito.',
    ],
    exemplo: 'Ela: “fui ver uma peça ontem.” Você: “qual? O que você achou do final?”, em vez de “legal, e a escola?”.',
    pergunta: {
      enunciado: 'A Ana conta que voltou a desenhar. Qual pergunta aproxima mais?',
      opcoes: ['“E o teatro, como tá?”', '“Que legal! O que você tá desenhando agora?”', '“Eu também queria desenhar.”'],
      certa: 1,
      porque: 'A pergunta de continuação segue o assunto dela e mostra que você ouviu (Huang e colegas, 2017).',
    },
    pratica: 'Na próxima conversa, faça duas perguntas seguidas sobre o mesmo assunto da pessoa.',
    cartao: { frente: 'Que tipo de pergunta mais aumenta a simpatia?', verso: 'A de continuação, que segue o que a pessoa acabou de dizer (Huang e colegas, 2017).' },
    selo: 'forte', fonte: 'Huang, Yeomans, Brooks, Minson e Gino, 2017',
  },
  {
    id: 'falar-fundo', trecho: 'falar', titulo: 'Ir um pouco mais fundo',
    ideia: [
      'A gente evita perguntas mais pessoais por achar que vai ser estranho. Em 12 experimentos, as conversas profundas foram menos estranhas e mais agradáveis do que as pessoas esperavam.',
      'Funcionou até entre desconhecidos. Com amigos, o ganho tende a ser maior.',
    ],
    exemplo: 'Em vez de “como foi o dia?”, tente “o que foi a melhor parte do seu dia?” ou “tem algo te preocupando ultimamente?”.',
    pergunta: {
      enunciado: 'O que as pessoas costumam errar sobre conversas profundas?',
      opcoes: ['Acham que serão mais estranhas e menos agradáveis do que são', 'Acham que serão mais agradáveis do que são', 'Acertam bem como vai ser'],
      certa: 0,
      porque: 'As pessoas subestimam o interesse do outro e o quanto vão gostar (Kardas, Kumar e Epley, 2022).',
    },
    pratica: 'Escolha uma pergunta mais funda e faça a alguém esta semana.',
    cartao: { frente: 'Conversas profundas são mais ou menos estranhas do que esperamos?', verso: 'Menos estranhas e mais agradáveis do que esperamos (Kardas, Kumar e Epley, 2022).' },
    selo: 'media', fonte: 'Kardas, Kumar e Epley, 2022',
  },
  {
    id: 'falar-boa', trecho: 'falar', titulo: 'Comemorar a boa notícia',
    ideia: [
      'Quando alguém conta algo bom, a sua resposta pesa. Mostrar alegria e pedir detalhes fortalece a relação. Um “legal” seco ou mudar de assunto afasta.',
      'Os pesquisadores chamam a boa resposta de “ativa e construtiva”.',
    ],
    exemplo: 'Ela passou na prova. Ativa e construtiva: “que demais! Como você ficou quando viu a nota?”.',
    pergunta: {
      enunciado: 'A Bia conta que ganhou um jogo difícil. Qual resposta é ativa e construtiva?',
      opcoes: ['“Legal.”', '“Sério?! Como foi a parte final?”', '“Mas esse jogo é fácil.”'],
      certa: 1,
      porque: 'Interesse ativo e entusiasmo fortalecem a relação; respostas passivas ou que diminuem afastam (Gable e colegas, 2004).',
    },
    pratica: 'Quando alguém contar uma boa notícia, faça uma pergunta sobre ela.',
    cartao: { frente: 'O que é uma resposta “ativa e construtiva”?', verso: 'Reagir a uma boa notícia com entusiasmo e perguntas (Gable e colegas, 2004).' },
    selo: 'media', fonte: 'Gable, Reis, Impett e Asher, 2004',
  },
  {
    id: 'falar-discordar', trecho: 'falar', titulo: 'Discordar sem brigar',
    ideia: [
      'Dá para discordar e ainda parecer aberto. Quatro coisas ajudaram nos estudos: reconhecer o ponto do outro, mostrar onde vocês concordam, falar com cautela (“talvez”, “pode ser”) e usar frases positivas, em vez de negações.',
      'Quem falou assim foi visto como mais aberto e confiável, e as conversas esquentaram menos.',
    ],
    exemplo: '“Entendo seu ponto, e concordo que o grupo tá desorganizado. Talvez a gente possa dividir as partes.”',
    pergunta: {
      enunciado: 'Qual frase mostra mais abertura numa discordância?',
      opcoes: ['“Não, você tá errado.”', '“Entendo por que você pensa isso. Pode ser que a gente veja de um jeito diferente.”', '“Tanto faz.”'],
      certa: 1,
      porque: 'Reconhecer e falar com cautela é o que os estudos chamaram de receptividade na conversa (Yeomans e colegas, 2020).',
    },
    pratica: 'Na próxima discordância, comece por “entendo por que você pensa isso”.',
    cartao: { frente: 'Quais são as quatro marcas da receptividade numa discordância?', verso: 'Reconhecer o outro, mostrar onde concordam, falar com cautela e usar frases positivas (Yeomans e colegas, 2020).' },
    selo: 'media', fonte: 'Yeomans, Minson, Collins, Chen e Gino, 2020',
  },
  {
    id: 'falar-abrir', trecho: 'falar', titulo: 'Abrir-se aos poucos',
    ideia: [
      'A proximidade cresce quando os dois contam coisas pessoais, aos poucos e em troca. Quem se abre é visto com mais simpatia, e quem ouve a confidência passa a gostar mais.',
      'O segredo é o ritmo: abrir demais de uma vez assusta; não abrir nunca deixa a relação na superfície.',
    ],
    exemplo: 'Ela contou que anda insegura com a faculdade. Você pode responder contando uma insegurança sua, curta, e voltar para ela.',
    pergunta: {
      enunciado: 'Como a proximidade costuma crescer?',
      opcoes: ['Contando tudo logo no começo', 'Os dois se abrindo aos poucos, em troca', 'Esperando o outro se abrir primeiro, sempre'],
      certa: 1,
      porque: 'Abertura recíproca e gradual aumenta a proximidade (Collins e Miller, 1994; Aron e colegas, 1997).',
    },
    pratica: 'Conte a alguém próximo uma coisa pequena e verdadeira que você ainda não tinha contado.',
    cartao: { frente: 'Como a abertura pessoal aproxima duas pessoas?', verso: 'Quando é recíproca e gradual: os dois se abrem aos poucos (Aron e colegas, 1997).' },
    selo: 'forte', fonte: 'Collins e Miller, 1994; Aron e colegas, 1997',
  },
  // ===== Fase 2: Cuidar =====
  {
    id: 'cuidar-quatro', trecho: 'cuidar', titulo: 'Os quatro hábitos da amizade',
    ideia: [
      'Um estudo com centenas de amizades achou quatro comportamentos que mantêm uma amizade viva: ser positivo, apoiar, se abrir e passar tempo junto.',
      'Quem fazia mais desses quatro tinha amizades mais próximas e mais satisfatórias. Nenhum deles sozinho segura a amizade: é a mistura.',
    ],
    exemplo: 'O Caio só aparece quando precisa de ajuda. Ele apoia quando pedem, mas quase nunca chama para fazer algo nem conta da própria vida. Faltam tempo junto e abertura.',
    pergunta: {
      enunciado: 'Qual destes NÃO está entre os quatro hábitos que mantêm uma amizade?',
      opcoes: ['Passar tempo junto', 'Concordar sempre com a pessoa', 'Contar coisas da sua vida'],
      certa: 1,
      porque: 'Os quatro são positividade, apoio, abertura e tempo junto (Oswald, Clark e Kelly, 2004). Concordar sempre não aparece, e pode até afastar.',
    },
    pratica: 'Escolha um amigo e veja qual dos quatro hábitos anda faltando. Faça esse esta semana.',
    ferramenta: 'Na ficha da pessoa, a aba Plano tem missões para cada um desses hábitos.',
    cartao: { frente: 'Quais os quatro hábitos que mantêm uma amizade?', verso: 'Positividade, apoio, abertura e tempo junto (Oswald, Clark e Kelly, 2004).' },
    selo: 'media', fonte: 'Oswald, Clark e Kelly, 2004',
  },
  {
    id: 'cuidar-tempo', trecho: 'cuidar', titulo: 'Amizade leva tempo',
    ideia: [
      'Uma pesquisa estimou quantas horas juntos fazem alguém virar amigo: cerca de 50 horas para um colega, 90 para um amigo e mais de 200 para um amigo próximo.',
      'O tipo de tempo importa: conversar, brincar e fazer coisas juntos conta mais do que só estar no mesmo lugar, como na sala de aula.',
    ],
    exemplo: 'Você e a Bia se veem todo dia na escola, mas quase só na aula. Um café a dois depois da aula vale mais para a amizade do que semanas de aula lado a lado.',
    pergunta: {
      enunciado: 'Que tipo de tempo mais faz uma amizade crescer?',
      opcoes: ['Estar na mesma sala sem conversar', 'Conversar e fazer coisas juntos', 'Curtir as postagens da pessoa'],
      certa: 1,
      porque: 'As horas que contam são as de interação de verdade: conversa, brincadeira e atividades juntos (Hall, 2019).',
    },
    pratica: 'Marque um programa curto com alguém de quem você quer ficar mais perto.',
    ferramenta: 'Na ficha, Preparar encontro (aba Conversas) ajuda a pensar no programa.',
    cartao: { frente: 'Quantas horas juntos, mais ou menos, para virar amigo próximo?', verso: 'Mais de 200 horas, e de interação de verdade (Hall, 2019).' },
    selo: 'media', fonte: 'Hall, 2019',
  },
  {
    id: 'cuidar-lances', trecho: 'cuidar', titulo: 'Responder aos pequenos chamados',
    ideia: [
      'Todo dia as pessoas fazem pequenos “chamados” de atenção: mostram um meme, comentam algo, suspiram, mandam uma foto.',
      'Nos estudos de Gottman, os casais que continuaram juntos respondiam a esses chamados com interesse muito mais vezes do que os que se separaram. Ignorar um chamado pequeno também é uma resposta.',
    ],
    exemplo: 'A Ana manda: “olha esse cachorro 😂”. Responder “kkk que fofo, é de quem?” é virar para ela. Deixar no visto é virar as costas, mesmo sem querer.',
    pergunta: {
      enunciado: 'A Bia diz “nossa, que dia…” enquanto você mexe no celular. O que é “virar para ela”?',
      opcoes: ['Continuar no celular, ela não pediu nada', 'Dizer “sempre é corrido, né”', 'Largar o celular e perguntar “o que aconteceu?”'],
      certa: 2,
      porque: 'Um suspiro ou comentário é um chamado. Mostrar interesse, mesmo rápido, é o que fortalece a relação (Gottman e Driver, 2004).',
    },
    pratica: 'Hoje, repare em três chamados pequenos de alguém e responda com interesse.',
    cartao: { frente: 'O que é um “chamado” (bid) numa relação?', verso: 'Um pedido pequeno de atenção: um comentário, um meme, um suspiro. Responder com interesse fortalece o laço (Gottman).' },
    selo: 'media', fonte: 'Gottman e Driver, 2004; Gottman, “Os sete princípios”',
  },
  {
    id: 'cuidar-contato', trecho: 'cuidar', titulo: 'Mandar um “oi” vale mais do que parece',
    ideia: [
      'Em vários experimentos, quem mandava uma mensagem curta para um amigo sumido achava que ele ia gostar pouco. Quem recebia gostava muito mais do que o outro previu.',
      'O efeito era maior quando a mensagem vinha de surpresa. A gente subestima o valor de lembrar de alguém.',
    ],
    exemplo: '“Vi um anúncio da peça que você gosta e lembrei de você. Como você tá?” Leva 20 segundos e pode fazer o dia da pessoa.',
    pergunta: {
      enunciado: 'Você pensa em mandar mensagem para um amigo que não fala faz meses. O que a pesquisa diz?',
      opcoes: ['Ele provavelmente vai gostar mais do que você imagina', 'Vai parecer estranho, melhor esperar ele falar', 'Só vale se tiver um motivo importante'],
      certa: 0,
      porque: 'Quem recebe valoriza o contato mais do que quem manda espera, principalmente quando é surpresa (Liu, Rim, Min e Min, 2022).',
    },
    pratica: 'Mande hoje um “lembrei de você” para alguém com quem você não fala faz tempo.',
    ferramenta: 'Os Círculos de proximidade mostram quem está sem contato faz tempo.',
    cartao: { frente: 'As pessoas valorizam receber um “oi” surpresa mais ou menos do que quem manda imagina?', verso: 'Mais. A gente subestima o valor de procurar alguém (Liu e colegas, 2022).' },
    selo: 'forte', fonte: 'Liu, Rim, Min e Min, 2022',
  },
  {
    id: 'cuidar-gratidao', trecho: 'cuidar', titulo: 'Agradecer em voz alta',
    ideia: [
      'Quem escreve um agradecimento costuma achar que a pessoa vai ficar sem graça e que o texto não vai sair bom.',
      'Nos experimentos, quem recebeu ficou bem mais feliz e menos constrangido do que o autor previu. O que importa é o calor da mensagem, não as palavras perfeitas.',
    ],
    exemplo: '“Queria te agradecer por ter ficado comigo naquele dia ruim. Fez muita diferença.” Simples e específico.',
    pergunta: {
      enunciado: 'O que mais faz um agradecimento funcionar?',
      opcoes: ['Escolher palavras perfeitas', 'Dizer de forma específica e sincera', 'Esperar uma data especial'],
      certa: 1,
      porque: 'Quem recebe liga para o carinho e para o que você reparou, não para a escrita (Kumar e Epley, 2018).',
    },
    pratica: 'Agradeça a alguém por uma coisa específica que a pessoa fez.',
    ferramenta: 'Na ficha, o painel Gratidão (aba Ficha) monta a mensagem com você.',
    cartao: { frente: 'Quem agradece costuma superestimar ou subestimar o efeito na outra pessoa?', verso: 'Subestimar. Quem recebe fica mais feliz e menos sem graça do que se espera (Kumar e Epley, 2018).' },
    selo: 'forte', fonte: 'Kumar e Epley, 2018',
  },
  {
    id: 'cuidar-novidade', trecho: 'cuidar', titulo: 'Fazer coisas novas juntos',
    ideia: [
      'Num experimento, casais que fizeram atividades novas e animadas juntos ficaram mais satisfeitos com a relação do que casais que fizeram coisas só agradáveis e conhecidas.',
      'A ideia é que a novidade, vivida junto, fica associada à pessoa. Vale para amizades também: aventuras pequenas criam histórias em comum.',
    ],
    exemplo: 'Em vez do mesmo filme de sempre, você e a Ana tentam uma oficina de cerâmica, uma trilha ou um jogo que nenhum dos dois conhece.',
    pergunta: {
      enunciado: 'Qual programa tende a aproximar mais, segundo esse estudo?',
      opcoes: ['Ir de novo ao lugar favorito de sempre', 'Algo novo e um pouco desafiador para os dois', 'Cada um no seu canto, conversando por mensagem'],
      certa: 1,
      porque: 'Atividades novas e animadas, feitas juntos, aumentaram a satisfação mais que as só agradáveis (Aron e colegas, 2000).',
    },
    pratica: 'Proponha a alguém um programa que vocês nunca fizeram.',
    ferramenta: 'O Mapa do amor sugere programas novos a partir dos favoritos da pessoa.',
    cartao: { frente: 'Programas novos ou conhecidos: qual aproxima mais um casal?', verso: 'Novos e animados, feitos juntos (Aron e colegas, 2000).' },
    selo: 'media', fonte: 'Aron, Norman, Aron, McKenna e Heyman, 2000',
  },
  // ===== Fase 2: Consertar =====
  {
    id: 'consertar-comeco', trecho: 'consertar', titulo: 'O começo decide a conversa',
    ideia: [
      'Em estudos com casais, o jeito como uma conversa difícil começava, nos primeiros minutos, previa muito bem como ela ia terminar.',
      'Começar com ataque (“você nunca…”) leva a defesa e briga. Começar com calma, falando do que você sente e do que precisa, abre espaço para resolver.',
    ],
    exemplo: 'Em vez de “você sempre some”, tente: “quando você fica dias sem responder, eu fico inseguro. Dá pra me avisar quando estiver corrido?”',
    pergunta: {
      enunciado: 'Qual é o começo mais calmo?',
      opcoes: ['“Você nunca liga pro que eu falo.”', '“Fiquei chateado quando fui interrompido. Posso terminar?”', '“De novo isso? Sério?”'],
      certa: 1,
      porque: 'Falar do que aconteceu, do que sentiu e do que precisa, sem acusar, é o “começo suave” (Gottman; Carrère e Gottman, 1999).',
    },
    pratica: 'Antes de uma conversa difícil, escreva a primeira frase no formato: quando… eu senti… você pode…?',
    ferramenta: 'Na ficha, Reparo (aba Conversas) monta essa fala com você.',
    cartao: { frente: 'O que é um “começo suave”?', verso: 'Falar do fato, do que sentiu e do que precisa, sem acusar. O começo prevê o fim da conversa (Gottman).' },
    selo: 'media', fonte: 'Carrère e Gottman, 1999',
  },
  {
    id: 'consertar-cavaleiros', trecho: 'consertar', titulo: 'Os quatro cavaleiros',
    ideia: [
      'Gottman chamou de “quatro cavaleiros” os hábitos que mais estragam uma relação: crítica (atacar a pessoa), desprezo (deboche, olhar de cima), defensividade (não assumir nada) e muro (se fechar e sumir).',
      'O desprezo é o pior deles. Cada um tem um antídoto: reclamar do fato em vez da pessoa, mostrar respeito, assumir a sua parte e pedir uma pausa em vez de sumir.',
    ],
    exemplo: '“Você é muito desligado” é crítica. “Você esqueceu de me buscar e eu fiquei esperando” é reclamação do fato. A segunda dá para resolver.',
    pergunta: {
      enunciado: 'A Bia revira os olhos e diz “ah tá, como se você soubesse”. Qual cavaleiro é esse?',
      opcoes: ['Desprezo', 'Defensividade', 'Muro'],
      certa: 0,
      porque: 'Deboche e revirar os olhos são desprezo, o cavaleiro que Gottman achou mais danoso. O antídoto é mostrar respeito e apreço.',
    },
    pratica: 'Na próxima discussão, repare se algum cavaleiro aparece em você e use o antídoto.',
    ferramenta: 'O Analisador (aba Conversas) aponta os cavaleiros numa frase.',
    cartao: { frente: 'Quais são os quatro cavaleiros de Gottman?', verso: 'Crítica, desprezo, defensividade e muro. O desprezo é o mais danoso.' },
    selo: 'media', fonte: 'Gottman, “Os sete princípios”; Gottman e Levenson, 1992',
  },
  {
    id: 'consertar-pausa', trecho: 'consertar', titulo: 'A pausa que salva a conversa',
    ideia: [
      'Numa briga, o corpo pode entrar em alerta: coração acelerado, calor, vontade de atacar ou fugir. Gottman chama isso de “inundação”. Nesse estado, a gente ouve pior e fala o que não quer.',
      'A saída é pedir uma pausa de verdade, de uns 20 minutos ou mais, fazendo outra coisa que acalme. E combinar de voltar à conversa, para não virar muro.',
    ],
    exemplo: '“Tô muito nervoso agora e vou falar besteira. Posso dar uma volta e a gente conversa daqui a meia hora?”',
    pergunta: {
      enunciado: 'O que diferencia uma pausa saudável de “dar um gelo”?',
      opcoes: ['A pausa é mais curta', 'Na pausa você avisa e combina de voltar', 'No gelo você não fica com raiva'],
      certa: 1,
      porque: 'A pausa é combinada e tem volta. O gelo é sumir sem explicar, que é o cavaleiro do muro (Gottman).',
    },
    pratica: 'Combine com alguém próximo uma frase para pedir pausa quando a conversa esquentar.',
    cartao: { frente: 'Quanto tempo, mais ou menos, dura uma boa pausa numa briga?', verso: 'Uns 20 minutos ou mais, fazendo algo calmo, e combinando de voltar (Gottman).' },
    selo: 'media', fonte: 'Gottman, “Os sete princípios”',
  },
  {
    id: 'consertar-desculpas', trecho: 'consertar', titulo: 'Um pedido de desculpas que funciona',
    ideia: [
      'Um estudo testou seis partes de um pedido de desculpas: expressar arrependimento, explicar o que deu errado, assumir a responsabilidade, dizer que vai mudar, oferecer reparar e pedir perdão.',
      'As duas que mais pesaram foram assumir a responsabilidade e oferecer reparar o dano. Pedir perdão foi a que menos pesou.',
    ],
    exemplo: '“Desculpa, eu errei em contar aquilo sem te perguntar. A culpa foi minha. Quer que eu fale com eles pra esclarecer?”',
    pergunta: {
      enunciado: 'Qual pedido de desculpas é mais forte?',
      opcoes: ['“Desculpa se você se sentiu mal.”', '“Errei em contar sem te perguntar. Posso consertar falando com eles?”', '“Desculpa, mas você também exagerou.”'],
      certa: 1,
      porque: 'Assumir a responsabilidade e oferecer reparar são as partes que mais contam (Lewicki, Polin e Lount, 2016). “Se você se sentiu” e “mas você” tiram a responsabilidade.',
    },
    pratica: 'Se você deve um pedido de desculpas, escreva um com responsabilidade e reparo.',
    ferramenta: 'O Reparo (aba Conversas) tem um passo para o pedido de desculpas.',
    cartao: { frente: 'Quais as duas partes mais importantes de um pedido de desculpas?', verso: 'Assumir a responsabilidade e oferecer reparar (Lewicki, Polin e Lount, 2016).' },
    selo: 'media', fonte: 'Lewicki, Polin e Lount, 2016',
  },
  {
    id: 'consertar-reparo', trecho: 'consertar', titulo: 'Tentativas de reparo',
    ideia: [
      'Casais e amigos que se dão bem também brigam. A diferença, segundo Gottman, é que eles fazem e aceitam “tentativas de reparo” no meio da briga.',
      'Uma tentativa de reparo é qualquer gesto que baixa a tensão: uma piada leve, “tá, você tem razão nisso”, “vamos recomeçar?”, um toque. Aceitar a tentativa do outro é tão importante quanto fazer.',
    ],
    exemplo: 'No meio da discussão a Ana diz: “tá, a gente tá brigando por causa de pizza, né?” e ri. Rir junto é aceitar o reparo.',
    pergunta: {
      enunciado: 'A Bia tenta: “desculpa, falei de um jeito ruim. Recomeço?” O que fazer?',
      opcoes: ['Aceitar e recomeçar a conversa', 'Dizer “agora é tarde”', 'Aproveitar para lembrar outros erros dela'],
      certa: 0,
      porque: 'Aceitar uma tentativa de reparo é um dos sinais mais fortes de uma relação que dura (Gottman).',
    },
    pratica: 'Pense numa frase de reparo que soe natural vindo de você e guarde para a próxima briga.',
    cartao: { frente: 'O que é uma tentativa de reparo?', verso: 'Um gesto que baixa a tensão no meio da briga: piada leve, “recomeço?”, reconhecer um ponto. Aceitar o do outro também conta.' },
    selo: 'media', fonte: 'Gottman, “Os sete princípios”',
  },
  {
    id: 'consertar-perdao', trecho: 'consertar', titulo: 'O que ajuda a perdoar',
    ideia: [
      'Uma análise de 175 estudos sobre perdão achou que três coisas mais ajudam a perdoar: um pedido de desculpas sincero, a empatia pela outra pessoa e o quanto a relação importa.',
      'Perdoar não é esquecer nem fingir que não doeu, e não obriga a voltar a confiar de imediato. É largar a vontade de revidar.',
    ],
    exemplo: 'O Caio pediu desculpas de verdade. Você ainda está chateado, mas decide não ficar jogando aquilo na cara dele. Isso já é perdoar, mesmo que a confiança volte aos poucos.',
    pergunta: {
      enunciado: 'O que é perdoar, segundo os pesquisadores?',
      opcoes: ['Esquecer o que aconteceu', 'Largar a vontade de revidar, sem fingir que não doeu', 'Voltar a confiar 100% na hora'],
      certa: 1,
      porque: 'Perdão é abrir mão da vingança e do ressentimento. Confiança e esquecimento são outra coisa (Fehr, Gelfand e Nag, 2010).',
    },
    pratica: 'Pense em algo pequeno que você ainda guarda de alguém. Dá para largar?',
    cartao: { frente: 'Quais três coisas mais ajudam a perdoar (Fehr e colegas, 2010)?', verso: 'Um pedido de desculpas, empatia pelo outro e o quanto a relação importa.' },
    selo: 'forte', fonte: 'Fehr, Gelfand e Nag, 2010',
  },
];

export const licaoRelPorId = new Map(LICOES_REL.map((l) => [l.id, l]));
export const indiceLicao = (id: string) => LICOES_REL.findIndex((l) => l.id === id);

export const CARTOES_TRILHA_REL: CartaoConteudo[] = LICOES_REL.map((l) => ({
  id: `r.t.${l.id}`, modulo: 'relacoes', nivel: 1, frente: l.cartao.frente, verso: l.cartao.verso,
}));

export type FeitoLicao = { acertou: boolean; em: string };

/** Pontos da lição: 10 por fazer, mais 5 se acertou de primeira. */
export const pontosLicao = (f: FeitoLicao) => 10 + (f.acertou ? 5 : 0);

/** A próxima lição liberada: a primeira não feita, na ordem da trilha. */
export function proximaLicao(feitas: Set<string>) {
  return LICOES_REL.find((l) => !feitas.has(l.id)) ?? null;
}
