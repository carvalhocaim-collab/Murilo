// Trilha de Relações: lições curtas, como no Duolingo. Fase 1: os trechos Ler e Falar.
// Cada lição: uma ideia, um exemplo, uma pergunta com explicação, uma prática e um cartão para as revisões.

import type { CartaoConteudo } from '../conteudo';
import type { Selo } from './evidencia';

export const MODULO_TRILHA_REL = 'relacoes-trilha';

export type Trecho = 'ler' | 'falar';
export const TRECHOS: { id: Trecho; nome: string; sub: string }[] = [
  { id: 'ler', nome: 'Ler', sub: 'Entender as pessoas sem adivinhar' },
  { id: 'falar', nome: 'Falar', sub: 'Conversas que aproximam' },
];

export type LicaoRel = {
  id: string;
  trecho: Trecho;
  titulo: string;
  ideia: string[];
  exemplo: string;
  pergunta: { enunciado: string; opcoes: string[]; certa: number; porque: string };
  pratica: string;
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
