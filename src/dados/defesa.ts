// "Lidar com manipulação" (#/relacoes/defesa): reconhecer táticas, treinar respostas e ler As 48 Leis do Poder com crítica.
// O foco é defesa: nada aqui ensina a usar as táticas contra alguém.
// Os cartões entram nas revisões (ids "r.df.*", módulo "relacoes-defesa").
// Conteúdo escrito pelo Claude a partir das fontes abaixo, ainda a revisar.
import type { CartaoConteudo, Fonte, Nivel } from '../conteudo';
import type { Selo } from './evidencia';

export const MODULO_DEFESA = 'relacoes-defesa';
/** Dia em que as fontes foram abertas (AAAA-MM-DD). */
export const DEFESA_CONFERIDA = '2026-12-23';

export const FONTES_DEFESA: Fonte[] = [
  { id: 'sep', nome: 'Stanford Encyclopedia of Philosophy, “The Ethics of Manipulation”', url: 'https://plato.stanford.edu/archives/win2025/entries/ethics-manipulation/' },
  { id: 'buss', nome: 'Buss e colegas, “Tactics of Manipulation”, 1987', url: 'https://cdn.la.utexas.edu/buss/files/2015/09/tactics_of_manipulation_1987_jpsp.pdf' },
  { id: 'inoculacao', nome: 'Roozenbeek e colegas, Science Advances, 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9401631' },
  { id: 'refutar', nome: 'Schmid e Betsch, Nature Human Behaviour, 2019', url: 'https://ideas.repec.org/a/nat/nathum/v3y2019i9d10.1038_s41562-019-0632-4.html' },
  { id: 'gish', nome: 'Wikipédia em inglês, “Gish gallop”', url: 'https://en.wikipedia.org/wiki/Gish_gallop' },
  { id: 'hilton', nome: 'Stanford, pesquisa de Katherine Hilton sobre interrupções, 2018', url: 'https://news.stanford.edu/stories/2018/05/exploring-interruption-conversation' },
  { id: 'mentira', nome: 'Bond e DePaulo, meta-análise, 2006', url: 'https://assets.aclu.org/live/uploads/document/foia/2006-Personality-and-Social-Psychology-Review-Accuracy-of-Deception-Judgements.pdf' },
  { id: 'porta', nome: 'Meta-análise sobre pedidos em sequência, Human Communication Research, 1984', url: 'https://pure.psu.edu/en/publications/sequentialrequest-persuasive-strategies-metaanalysis-of-footinthe/' },
  { id: 'porta2', nome: 'Repetição do estudo da “porta na cara”, Universidade de Tilburg', url: 'https://research.tilburguniversity.edu/en/publications/does-social-psychology-persist-over-half-a-century-a-direct-repli/' },
  { id: 'sweet', nome: 'Paige Sweet, “The Sociology of Gaslighting”, 2019', url: 'https://journals.sagepub.com/doi/10.1177/0003122419874843' },
  { id: 'poder', nome: 'Berkeley, estudo sobre pessoas egoístas e poder, 2020', url: 'https://news.berkeley.edu/2020/08/31/being-a-selfish-jerk-doesnt-get-you-ahead-research-finds/' },
  { id: 'leis', nome: 'Wikipédia em inglês, “The 48 Laws of Power”', url: 'https://en.wikipedia.org/wiki/The_48_Laws_of_Power' },
  { id: 'listaleis', nome: 'Shortform, lista das 48 leis', url: 'https://www.shortform.com/blog/pt-br/what-are-the-48-laws-of-power/' },
  { id: 'planos', nome: 'Gollwitzer e Sheeran, meta-análise, 2006', url: 'https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f' },
  { id: 'janones', nome: 'Gazeta do Povo, 29/10/2023', url: 'https://www.gazetadopovo.com.br/republica/janones-diz-que-manipulou-informacoes-nas-eleicoes-e-que-metodo-e-eticamente-duvidoso/' },
  { id: 'janones26', nome: 'Congresso em Foco, eleição de 2026', url: 'https://www.congressoemfoco.com.br/noticia/129889/andre-janones-rede-foi-eleito-deputado-federal-por-minas-gerais' },
  { id: 'marcal', nome: 'O Liberal, 24/9/2024', url: 'https://www.oliberal.com/eleicoes/marcal-defende-estrategia-para-aparecer-sei-que-ainda-sou-visto-como-um-imbecil-1.865595' },
  { id: 'marcal2', nome: 'InfoMoney, debate de 14/8/2024', url: 'https://www.infomoney.com.br/politica/marcal-busca-holofotes-em-debate-com-ofensas-provocacoes-e-cortes-para-redes/' },
  { id: 'lei', nome: 'Lei 14.188, de 2021', url: 'https://legis.senado.leg.br/norma/34628171/publicacao/34628407' },
  { id: 'ligue180', nome: 'gov.br, Ligue 180', url: 'https://www.gov.br/pt-br/servicos/denunciar-e-buscar-ajuda-a-vitimas-de-violencia-contra-mulheres' },
];

type ComFontes = { fontes: string[] };

/** As três perguntas que separam manipulação de persuasão. */
export const PERGUNTAS_DEFESA: { nome: string; texto: string }[] = [
  { nome: 'Está escondendo algo?', texto: 'A pessoa contaria em voz alta o que está fazendo? Quem convence de forma honesta não perde nada ao mostrar o jogo.' },
  { nome: 'Está me apertando?', texto: 'Pressa, culpa, medo, insistência ou plateia no lugar de razões.' },
  { nome: 'Posso dizer não?', texto: 'Imagine o seu “não”. Se vier um argumento, é conversa. Se vier castigo, é pressão.' },
];

export type GrupoTatica = 'debate' | 'pedido' | 'convivio';
export const GRUPOS_TATICA: { id: GrupoTatica; nome: string; sobre: string }[] = [
  { id: 'debate', nome: 'Em discussões', sobre: 'Para ganhar a conversa, ou parecer que ganhou.' },
  { id: 'pedido', nome: 'Em pedidos', sobre: 'Para conseguir um “sim” que você não daria com calma.' },
  { id: 'convivio', nome: 'No convívio', sobre: 'Para controlar o que você sente ou faz ao longo do tempo.' },
];

export type Tatica = ComFontes & {
  id: string;
  grupo: GrupoTatica;
  nome: string;
  parece: string;
  porque: string;
  /** quando o mesmo comportamento não é manipulação */
  inocente: string;
  fazer: string;
  frase: string;
  /** o quanto a pesquisa apoia o que a ficha diz, explicado em "base" */
  selo: Selo;
  base: string;
};

export const TATICAS: Tatica[] = [
  {
    id: 'metralhadora', grupo: 'debate', nome: 'Metralhadora de argumentos',
    parece: 'A pessoa solta oito afirmações em trinta segundos. Você responde a uma, e ela diz que você fugiu das outras sete.',
    porque: 'Afirmar leva segundos, e refutar leva minutos. Para quem assiste, quantidade parece razão. Em inglês, o nome é Gish gallop.',
    inocente: 'Quem está nervoso ou empolgado também despeja tudo de uma vez. A diferença aparece quando você pede para escolher um ponto: a pessoa de boa-fé escolhe.',
    fazer: 'Não corra atrás de tudo. Escolha uma afirmação fraca, responda bem a ela, não saia dela até terminar e diga em voz alta o que está acontecendo.',
    frase: 'Você disse oito coisas. Vou responder a uma direito. Qual é a mais importante para você?',
    selo: 'fraca', base: 'O nome é de 1994, da antropóloga Eugenie Scott. Os três passos são conselho do jornalista Mehdi Hasan, e não um método testado.', fontes: ['gish'],
  },
  {
    id: 'por-cima', grupo: 'debate', nome: 'Falar por cima',
    parece: 'Você começa a frase, e a pessoa entra no meio, mais alto. Toda vez que o argumento vai chegar, ela corta.',
    porque: 'Quem segura a palavra decide o assunto. E você passa a disputar a vez de falar, em vez de defender a ideia.',
    inocente: 'Muita gente interrompe por entusiasmo. Numa pesquisa com 5 mil pessoas, umas viram a fala sobreposta como sinal de interesse, e outras, como grosseria. Repare se ela corta só quando você discorda.',
    fazer: 'Pare, espere um segundo e retome a mesma frase, no mesmo tom. Se continuar, peça a regra antes de voltar ao assunto. Se não houver regra, você pode sair.',
    frase: 'Vou terminar a frase e depois te escuto.',
    selo: 'media', base: 'A pesquisa mostra que interromper tem sentidos diferentes para pessoas diferentes. As frases de resposta são conselho prático.', fontes: ['hilton'],
  },
  {
    id: 'dilema', grupo: 'debate', nome: 'Falso dilema',
    parece: '“Ou você está comigo, ou está contra mim.” Só existem duas portas, e uma delas é horrível.',
    porque: 'Escolher entre duas opções é mais fácil do que procurar a terceira.',
    inocente: 'Às vezes só há mesmo duas opções. Teste: tente dizer uma terceira que seja real.',
    fazer: 'Recuse a moldura antes de responder. Diga a opção que ficou de fora.',
    frase: 'Não são só essas duas. Também dá para concordar com uma parte.',
    selo: 'forte', base: 'Em estudos com cerca de 30 mil pessoas, vídeos curtos melhoraram o reconhecimento desta tática. No teste dentro do YouTube, o ganho foi pequeno, de cerca de 5%.', fontes: ['inoculacao'],
  },
  {
    id: 'pessoa', grupo: 'debate', nome: 'Ataque à pessoa',
    parece: '“Quem é você para falar disso?” O assunto era a ideia, e virou você.',
    porque: 'Quem é atacado se defende, e o argumento fica sem resposta.',
    inocente: 'Perguntar pela experiência ou pelo interesse de alguém é justo quando isso muda o peso do que foi dito.',
    fazer: 'Não defenda o seu caráter. Volte ao argumento com uma pergunta.',
    frase: 'Pode ser que eu seja tudo isso. E o argumento, onde está errado?',
    selo: 'forte', base: 'Uma das cinco táticas testadas nos mesmos estudos com vídeos curtos.', fontes: ['inoculacao'],
  },
  {
    id: 'emocao', grupo: 'debate', nome: 'Emoção no lugar da prova',
    parece: 'Palavras como “absurdo”, “destruir” e “nossas crianças” chegam antes de qualquer dado.',
    porque: 'Com medo ou raiva, a vontade é agir logo, e não conferir.',
    inocente: 'Emoção não é mentira. Um assunto grave pode e deve emocionar. O problema é quando ela substitui a prova.',
    fazer: 'Dê nome ao que sentiu e separe do que foi provado.',
    frase: 'Isso me preocupa também. O que mostra que é verdade?',
    selo: 'forte', base: 'Os vídeos sobre linguagem emocional melhoraram o reconhecimento em laboratório. No YouTube, o efeito foi muito pequeno.', fontes: ['inoculacao'],
  },
  {
    id: 'bode', grupo: 'debate', nome: 'Bode expiatório',
    parece: 'Um problema com dez causas ganha um culpado só, de preferência um grupo que não está na sala.',
    porque: 'Um culpado é mais fácil de entender do que um sistema, e une quem está ouvindo.',
    inocente: 'Às vezes há mesmo um responsável. Peça a ligação entre o que ele fez e o problema.',
    fazer: 'Pergunte pelas outras causas e pelo que mudaria se o “culpado” sumisse amanhã.',
    frase: 'Se esse grupo sumisse amanhã, o problema acabaria?',
    selo: 'media', base: 'Também testada nos estudos com vídeos, com o menor efeito das cinco.', fontes: ['inoculacao'],
  },
  {
    id: 'palavras', grupo: 'debate', nome: 'Verdade montada para enganar',
    parece: 'Cada palavra é defensável, mas a frase foi feita para você concluir outra coisa. “Não posso falar o que vi no celular dele.”',
    porque: 'Quem conclui é você. Se der errado, a pessoa diz que nunca afirmou aquilo.',
    inocente: 'Todo mundo se expressa mal às vezes. Quem não quis enganar corrige na hora.',
    fazer: 'Repita a conclusão em voz alta e peça um sim ou não.',
    frase: 'Você está afirmando que isso aconteceu? Sim ou não?',
    selo: 'reflexao', base: 'Na filosofia, uma das explicações do que é manipular é justamente induzir uma crença falsa, com ou sem mentira.', fontes: ['sep', 'janones'],
  },
  {
    id: 'escada', grupo: 'pedido', nome: 'Pedido em escada',
    parece: 'Pede algo pequeno e depois aumenta. Ou pede algo enorme, ouve não, e “cede” para o que queria desde o começo.',
    porque: 'Depois de um sim, dizer não parece incoerente. Depois de uma “concessão”, parece ingrato.',
    inocente: 'Negociar é assim mesmo, e pedir menos depois de um não pode ser só bom senso.',
    fazer: 'Julgue cada pedido como se fosse o primeiro. Pergunte se você aceitaria isso sozinho, sem o pedido anterior.',
    frase: 'Esse é outro pedido. Vou pensar nele do zero.',
    selo: 'media', base: 'O efeito existe, e o da concessão se repetiu décadas depois. Mas uma revisão de 1984 achou efeitos pequenos nas duas formas.', fontes: ['porta', 'porta2'],
  },
  {
    id: 'pressa', grupo: 'pedido', nome: 'Pressa e insistência',
    parece: '“É só hoje.” “Decide agora.” “Todo mundo já topou.” E a mesma pergunta pela quinta vez.',
    porque: 'Ceder acaba com o incômodo. Nesse caso você não foi convencido, foi cansado.',
    inocente: 'Prazos reais existem. Quem tem um prazo real explica de onde ele vem.',
    fazer: 'Tire a pressa da conversa. Tenha uma regra sua, como nunca decidir algo grande no mesmo dia.',
    frase: 'Se a resposta precisa ser agora, a resposta é não.',
    selo: 'reflexao', base: 'Para parte dos filósofos, manipular é pressionar sem chegar a obrigar. Insistência e pressão do grupo são exemplos clássicos.', fontes: ['sep'],
  },
  {
    id: 'charme', grupo: 'pedido', nome: 'Charme antes do pedido',
    parece: 'Os elogios chegam de repente, e o favor vem logo atrás.',
    porque: 'É difícil dizer não a quem acabou de ser gentil.',
    inocente: 'Quase sempre gentileza é gentileza. Só repare se ela some quando você diz não.',
    fazer: 'Agradeça o elogio e responda ao pedido em separado.',
    frase: 'Obrigado, de verdade. Sobre o favor, dessa vez não consigo.',
    selo: 'media', base: 'Num estudo com 59 casais de namorados, o charme apareceu mais para levar o outro a fazer algo. É um estudo pequeno, com universitários.', fontes: ['buss'],
  },
  {
    id: 'silencio', grupo: 'convivio', nome: 'Silêncio como castigo',
    parece: 'A pessoa some ou para de falar até você ceder, sem dizer o que houve.',
    porque: 'O silêncio incomoda, e você tenta consertar algo que nem sabe o que é.',
    inocente: 'Pedir um tempo para esfriar a cabeça é saudável. Quem pede tempo avisa e volta.',
    fazer: 'Abra a porta uma vez, sem adivinhar nem pedir desculpa por algo que você não sabe. Depois, siga o seu dia.',
    frase: 'Percebi que você se afastou. Quando quiser conversar, eu quero ouvir.',
    selo: 'media', base: 'No mesmo estudo com casais, silêncio e coerção apareceram mais para fazer o outro parar com algo.', fontes: ['buss'],
  },
  {
    id: 'culpa', grupo: 'convivio', nome: 'Chantagem emocional',
    parece: '“Depois de tudo o que eu fiz por você.” O seu limite vira uma ofensa.',
    porque: 'A culpa faz o seu “não” parecer maldade.',
    inocente: 'Dizer “isso me magoou” é honesto, e pode ser verdade. Vira chantagem quando a mágoa é o preço do seu não.',
    fazer: 'Reconheça o sentimento e mantenha o limite. As duas coisas cabem na mesma frase.',
    frase: 'Entendo que você ficou triste. Mesmo assim, não vou.',
    selo: 'reflexao', base: 'É um dos exemplos usados pelos filósofos para discutir o que é manipular.', fontes: ['sep'],
  },
  {
    id: 'duvidar', grupo: 'convivio', nome: 'Fazer você duvidar de si',
    parece: '“Isso nunca aconteceu.” “Você é louco.” De novo e de novo, até você não confiar na própria memória. Em inglês, gaslighting.',
    porque: 'Quem não confia no que viu passa a depender da versão do outro.',
    inocente: 'Duas pessoas lembram a mesma cena de jeitos diferentes o tempo todo. Discordar de você uma vez não é isso.',
    fazer: 'Escreva o que aconteceu, com data, e converse com alguém de fora. Não tente convencer quem nega tudo.',
    frase: 'A gente lembra diferente. Eu confio no que vi.',
    selo: 'media', base: 'A socióloga Paige Sweet estudou isso em casos de violência doméstica. Ela defende que a tática se apoia em desigualdades de poder que já existem.', fontes: ['sweet'],
  },
];
export const taticaPorId = new Map(TATICAS.map((t) => [t.id, t]));
/** A opção "não é manipulação" do treino. */
export const NENHUMA = 'nenhuma';
export const nomeDaTatica = (id: string) => (id === NENHUMA ? 'Nada disso: é uma conversa normal' : taticaPorId.get(id)!.nome);

export type Cena = {
  id: string;
  onde: string;
  fala: string;
  opcoes: string[];
  certa: string;
  porque: string;
  respostas: { texto: string; boa: boolean; efeito: string }[];
};

/** Cenas inventadas. Três delas não são manipulação, para não treinar desconfiança de tudo. */
export const CENAS: Cena[] = [
  {
    id: 'grupo', onde: 'No grupo da turma',
    fala: '“Ou você assina o abaixo-assinado, ou está do lado de quem quer acabar com a escola.”',
    opcoes: ['bode', 'dilema', 'escada'], certa: 'dilema',
    porque: 'Dá para defender a escola e discordar do texto. A terceira opção ficou de fora.',
    respostas: [
      { texto: '“Tá bom, eu assino, não quero problema.”', boa: false, efeito: 'Você assinou para fugir do rótulo, e não porque concorda.' },
      { texto: '“Quero defender a escola e não concordo com esse texto. O que muda se a gente reescrever o segundo ponto?”', boa: true, efeito: 'Você mostrou a terceira opção e ainda fez uma proposta.' },
      { texto: '“Quem escreveu isso é um ignorante.”', boa: false, efeito: 'Agora o ataque à pessoa é seu, e o texto ficou sem resposta.' },
    ],
  },
  {
    id: 'corta', onde: 'Num debate na sala',
    fala: 'Você: “O dado mais importante é que...” Ele, mais alto: “Dado! Agora todo mundo tem dado!” É a quarta vez, sempre antes do seu argumento.',
    opcoes: ['por-cima', NENHUMA, 'silencio'], certa: 'por-cima',
    porque: 'O corte se repete e sempre cai no mesmo lugar: antes do argumento. O padrão importa mais do que uma interrupção solta.',
    respostas: [
      { texto: 'Falar mais alto do que ele.', boa: false, efeito: 'Vira disputa de volume, e nisso ele tem treino.' },
      { texto: 'Ficar quieto até ele deixar.', boa: false, efeito: 'Ele aprende que cortar funciona.' },
      { texto: 'Parar um segundo e retomar igual: “O dado mais importante é que...” E, na próxima: “Vou terminar e depois te escuto.”', boa: true, efeito: 'Quem assiste percebe quem está cortando, e a sua frase chega ao fim.' },
    ],
  },
  {
    id: 'amiga', onde: 'Conversa com uma amiga',
    fala: 'Ela entra no meio da sua história: “Não acredito! Comigo também! E aí, o que você fez?”',
    opcoes: ['por-cima', 'emocao', NENHUMA], certa: NENHUMA,
    porque: 'Ela interrompeu, mas devolveu a palavra com uma pergunta. Isso é interesse.',
    respostas: [
      { texto: '“Você sempre me corta para falar de você.”', boa: false, efeito: 'Você acusou de controle quem estava participando.' },
      { texto: 'Contar o que você fez e depois perguntar da história dela.', boa: true, efeito: 'A conversa segue, com espaço para as duas histórias.' },
      { texto: 'Parar de contar e ficar em silêncio.', boa: false, efeito: 'Ela não vai saber o que houve, e quem usou o silêncio foi você.' },
    ],
  },
  {
    id: 'rajada', onde: 'Almoço de família',
    fala: '“A escola não ensina nada, professor falta, na minha época era melhor, celular estragou tudo, ninguém lê, outro país já resolveu, e você nem sabe a tabuada!”',
    opcoes: ['metralhadora', 'charme', 'dilema'], certa: 'metralhadora',
    porque: 'São sete afirmações em uma frase. Responder a todas levaria o almoço inteiro.',
    respostas: [
      { texto: 'Responder às sete, uma por uma, bem rápido.', boa: false, efeito: 'Você corre, erra uma, e é dessa que todos vão falar.' },
      { texto: '“Foram muitas coisas. Fico com uma: quais países resolveram, e como?”', boa: true, efeito: 'Uma pergunta concreta. Agora quem precisa explicar é quem afirmou.' },
      { texto: '“Eu sei a tabuada, sim!”', boa: false, efeito: 'Você mordeu a isca pessoal, e as outras seis ficaram valendo.' },
    ],
  },
  {
    id: 'favor', onde: 'Mensagem de um colega',
    fala: '“Me empresta 500 reais? Não? Tranquilo. Então só 100, você não vai me negar 100, né?”',
    opcoes: ['duvidar', 'escada', 'pessoa'], certa: 'escada',
    porque: 'Os 100 parecem pouco porque vieram depois dos 500. A pergunta é se você emprestaria 100 se ele só tivesse pedido 100.',
    respostas: [
      { texto: '“Cem eu consigo, já que são só cem.”', boa: false, efeito: 'Pode ser a decisão certa, mas o motivo foi a comparação, e não o seu bolso.' },
      { texto: '“Você está me manipulando!”', boa: false, efeito: 'Você não sabe a intenção dele. Responda ao pedido, e não ao que você imagina.' },
      { texto: '“Emprestar dinheiro eu não consigo agora. Posso te ajudar de outro jeito?”', boa: true, efeito: 'Um não claro, sem acusar e sem abandonar a pessoa.' },
    ],
  },
  {
    id: 'critica', onde: 'Um professor devolve a sua redação',
    fala: '“O segundo parágrafo não sustenta a tese. Falta um dado ou um exemplo. Reescreve esse trecho e me mostra.”',
    opcoes: ['pessoa', NENHUMA, 'pressa'], certa: NENHUMA,
    porque: 'Ele criticou o texto, disse o motivo e mostrou o caminho. Crítica que incomoda não é manipulação.',
    respostas: [
      { texto: '“Você só está querendo me derrubar.”', boa: false, efeito: 'Chamar toda crítica de manipulação é um jeito de nunca aprender com ninguém.' },
      { texto: '“Um dado do IBGE serviria ali?”', boa: true, efeito: 'Você tratou a crítica como informação.' },
      { texto: 'Concordar por fora e não mudar nada.', boa: false, efeito: 'Você perdeu a parte útil e não disse que discorda.' },
    ],
  },
  {
    id: 'festa', onde: 'Você avisou que não vai à festa',
    fala: '“Depois de tudo o que eu fiz por você, é assim? Tudo bem. Eu já esperava isso de você.”',
    opcoes: ['culpa', 'metralhadora', 'palavras'], certa: 'culpa',
    porque: 'O convite virou dívida. A mágoa pode ser real, mas está sendo usada como preço do seu não.',
    respostas: [
      { texto: '“Desculpa, desculpa, eu vou.”', boa: false, efeito: 'Você foi pela culpa, e a culpa vai voltar no próximo não.' },
      { texto: '“Entendo que você ficou triste, e sou grato pelo que fez. Dessa vez não vou.”', boa: true, efeito: 'Você acolheu o sentimento e manteve o limite.' },
      { texto: '“Nunca te pedi nada.”', boa: false, efeito: 'Você ganhou o golpe e perdeu a relação. Ela pode estar triste de verdade.' },
    ],
  },
  {
    id: 'insinua', onde: 'Entrevista de um candidato',
    fala: '“Não vou dizer o que tem naquele documento. Só digo que, se eu fosse ele, não estaria dormindo.”',
    opcoes: ['pressa', 'bode', 'palavras'], certa: 'palavras',
    porque: 'Ele não afirmou nada, e você já imaginou um crime. A conclusão ficou por sua conta.',
    respostas: [
      { texto: 'Compartilhar: “Olha o que descobriram!”', boa: false, efeito: 'Ele não afirmou. Agora quem afirmou foi você.' },
      { texto: 'Perguntar: “O que ele disse, exatamente? Há documento?”', boa: true, efeito: 'Tirando o suspense, sobra só o que foi provado. Aqui, nada.' },
      { texto: 'Concluir que é tudo mentira.', boa: false, efeito: 'Também não dá para saber. “Não foi provado” é diferente de “é falso”.' },
    ],
  },
  {
    id: 'prazo', onde: 'Secretaria da escola',
    fala: '“A inscrição fecha sexta, às 18h. Está no edital, na página 3. Se passar, só no ano que vem.”',
    opcoes: [NENHUMA, 'pressa', 'dilema'], certa: NENHUMA,
    porque: 'O prazo é real, tem origem e dá para conferir. Pressa verdadeira aceita verificação.',
    respostas: [
      { texto: 'Deixar passar, para não ceder à pressão.', boa: false, efeito: 'Desconfiar de tudo também custa caro: você perdeu a inscrição.' },
      { texto: 'Conferir o edital e se organizar.', boa: true, efeito: 'Conferir leva dois minutos e resolve a dúvida.' },
      { texto: 'Discutir com a secretaria.', boa: false, efeito: 'Quem avisou o prazo não foi quem o criou.' },
    ],
  },
  {
    id: 'negou', onde: 'Depois de uma discussão',
    fala: '“Eu nunca disse isso. Você inventa coisa. Pergunta para qualquer um, todo mundo acha você desequilibrado.” Acontece toda semana.',
    opcoes: ['charme', 'duvidar', 'escada'], certa: 'duvidar',
    porque: 'Uma lembrança diferente seria normal. Aqui há repetição, ataque à sua sanidade e uma plateia que ninguém pode conferir.',
    respostas: [
      { texto: 'Anotar o que aconteceu e conversar com alguém de confiança, fora da situação.', boa: true, efeito: 'Você recupera um ponto de apoio que não depende da versão dela.' },
      { texto: 'Discutir até a pessoa admitir.', boa: false, efeito: 'Quem nega tudo não vai admitir, e você sai mais cansado e com mais dúvida.' },
      { texto: 'Aceitar que o problema é a sua memória.', boa: false, efeito: 'Toda memória falha às vezes, mas não toda semana, sobre tudo e só com a mesma pessoa.' },
    ],
  },
];

/** O treino de rajada: as falas aparecem uma a uma e a pessoa escolhe a qual responder. */
export const RAJADA: { tema: string; falas: { texto: string; boa: boolean; efeito: string }[] } = {
  tema: 'Você defendeu que a aula poderia começar às 9h. O outro lado responde sem parar:',
  falas: [
    { texto: 'Isso é coisa de preguiçoso!', boa: false, efeito: 'É isca. Responder aqui troca o assunto: sai o horário, entra você.' },
    { texto: 'Os pais trabalham cedo, quem vai levar os filhos?', boa: false, efeito: 'Este é o ponto mais forte dele. Merece resposta honesta, mas começar por ele sem se preparar é difícil. Guarde para depois.' },
    { texto: 'Nenhuma escola do mundo faz isso!', boa: true, efeito: 'Boa escolha. “Nenhuma” e “nunca” caem com um único exemplo contrário. Peça a fonte ou traga um caso.' },
    { texto: 'Vai aumentar o trânsito!', boa: false, efeito: 'Dá para discutir, mas ninguém ali tem o dado. Vira opinião contra opinião.' },
    { texto: 'Na minha época todo mundo acordava às cinco!', boa: false, efeito: 'É uma lembrança, e não um argumento. Pode deixar passar.' },
    { texto: 'Daqui a pouco vão querer aula ao meio-dia!', boa: false, efeito: 'É exagero sobre algo que você não disse. Serve só um “não foi isso que propus”.' },
    { texto: 'E você nem respondeu nada até agora!', boa: false, efeito: 'Foi ele quem não deixou. Se morder essa, você passa a se defender.' },
  ],
};

export const PASSOS_DEBATE: { nome: string; texto: string }[] = [
  { nome: 'Combine a regra antes', texto: '“Dois minutos para cada um, sem cortar.” É mais fácil cobrar uma regra do que pedir educação no meio da briga.' },
  { nome: 'Desacelere', texto: 'Respire e fale mais devagar do que ele. A sua calma tira o ritmo da rajada.' },
  { nome: 'Escolha um ponto', texto: 'O mais fraco, com uma palavra absoluta: “sempre”, “nenhum”, “todo mundo”. Responda só a ele.' },
  { nome: 'Não saia do ponto', texto: 'Quando ele pular de assunto: “Já chego nesse. Antes, o que você diz sobre este?”' },
  { nome: 'Dê nome ao que está acontecendo', texto: '“Reparem que foram oito afirmações e nenhuma fonte.” Mostrar a técnica ajuda quem assiste.' },
  { nome: 'Fale para quem escuta', texto: 'Quem está em cena raramente muda de ideia ali. Quem assiste pode mudar.' },
  { nome: 'Saia quando não houver troca', texto: '“Quando der para um falar e o outro ouvir, eu volto.” Sair de um monólogo não é perder.' },
];

export type CasoReal = ComFontes & { quem: string; quando: string; fato: string; tatica: string; outroLado: string; limite: string };
/** Casos de campos políticos opostos, com a mesma régua: o que a própria pessoa admitiu em público. */
export const CASOS_REAIS: CasoReal[] = [
  {
    quem: 'André Janones', quando: '2022 e 2023',
    fato: 'Deputado federal por Minas Gerais, hoje na Rede, e apoiador de Lula. Em outubro de 2023 ele disse: “Eu manipulo a informação”. Contou que fazia um jogo de palavras para o eleitor entender que ele dizia uma coisa que não estava dizendo.',
    tatica: 'palavras',
    outroLado: 'Ele nega ter espalhado notícia falsa. Chamou o que fez de blefe e admitiu que o método é discutível do ponto de vista ético.',
    limite: 'Sobre falar por cima dos outros em debates, não encontrei um registro que eu pudesse conferir. Assista e conte você, no exercício abaixo. As fontes que abri também não o descrevem como comunista.',
    fontes: ['janones', 'janones26'],
  },
  {
    quem: 'Pablo Marçal', quando: '2024',
    fato: 'Candidato a prefeito de São Paulo pelo PRTB, com embates mais duros contra adversários de esquerda. Em setembro de 2024 reconheceu que partiram dele as provocações antes de um debate e disse que, “se eu não chamasse atenção, não teria como”.',
    tatica: 'pessoa',
    outroLado: 'Ele diz que era a única saída para uma campanha em desvantagem, que só tinha as redes sociais.',
    limite: 'Provocar para aparecer é uma escolha que ele assumiu. Isso não diz se cada proposta dele era boa ou ruim.',
    fontes: ['marcal', 'marcal2'],
  },
];

export type LeiLida = { numero: number; ideia: string; defesa: string; critica: string };
/** Resumos com palavras nossas, e não o texto do livro. */
export const LEIS_LIDAS: LeiLida[] = [
  { numero: 3, ideia: 'Esconder as próprias intenções.', defesa: 'Pergunte direto: “O que você ganha com isso?” Repare se a resposta muda conforme quem está ouvindo.', critica: 'Guardar um plano é diferente de enganar. Quem esconde tudo também não consegue ajuda.' },
  { numero: 4, ideia: 'Dizer menos do que o necessário.', defesa: 'Não preencha o silêncio do outro contando demais. Espere.', critica: 'Usada com honestidade, é um bom conselho, e o contrário exato da rajada de argumentos.' },
  { numero: 7, ideia: 'Deixar os outros trabalharem e ficar com o crédito.', defesa: 'Registre quem fez o quê, por escrito e na hora: “Segue a parte que eu fiz”.', critica: 'Funciona uma vez com cada pessoa. Depois, ninguém mais quer trabalhar junto.' },
  { numero: 9, ideia: 'Vencer pelas ações, e não pela discussão.', defesa: 'Não aceite todo convite para discutir. Às vezes mostrar resolve mais.', critica: 'Conselho útil. Mas numa democracia, discutir também é agir.' },
  { numero: 11, ideia: 'Manter os outros dependentes de você.', defesa: 'Tenha mais de uma pessoa, uma renda ou uma fonte de informação. Desconfie de quem tenta afastar você dos outros.', critica: 'Dependência cria ressentimento. Quem fica porque precisa vai embora quando pode.' },
  { numero: 12, ideia: 'Usar uma honestidade escolhida para desarmar.', defesa: 'Uma confissão não prova o resto. Confira a parte que importa.', critica: 'Se o gesto honesto é descoberto como truque, os próximos perdem o valor.' },
  { numero: 14, ideia: 'Fazer-se de amigo e agir como espião.', defesa: 'Conte segredos aos poucos e repare se o que você disse volta por outra boca.', critica: 'A maioria dos amigos que perguntam só tem interesse em você. Tratar todos como espiões deixa você sozinho.' },
  { numero: 31, ideia: 'Controlar as opções que o outro tem.', defesa: 'Antes de escolher entre A e B, pergunte quem fez a lista. É o falso dilema.', critica: 'Oferecer opções pode ser cuidado, se a pessoa puder pedir outra.' },
  { numero: 33, ideia: 'Descobrir o ponto fraco de cada um.', defesa: 'Conheça o seu antes: elogio, medo de ficar de fora, culpa, raiva. Quem sabe onde é puxado percebe o puxão.', critica: 'Conhecer a fraqueza de alguém também serve para cuidar dela.' },
  { numero: 39, ideia: 'Agitar as águas para pescar: irritar o outro e ficar calmo.', defesa: 'Quando a raiva subir, pergunte: “Quem ganha se eu explodir agora?” E faça uma pausa.', critica: 'É a lei mais visível nos debates feitos para virar corte de vídeo.' },
];

export const JOGO: { aFavor: (ComFontes & { texto: string })[]; contra: (ComFontes & { texto: string })[] } = {
  aFavor: [
    { texto: 'Tentar influenciar é comum, até entre namorados. O estudo de David Buss encontrou seis táticas: charme, silêncio, coerção, razão, regressão (como fazer birra) e se rebaixar.', fontes: ['buss'] },
    { texto: 'E não precisa de maldade. Para Buss, manipular não supõe má intenção, e alguns filósofos aceitam manipulação sem consciência. Nisso, a sua observação tem apoio.', fontes: ['buss', 'sep'] },
  ],
  contra: [
    { texto: 'Jogar sujo não deu vantagem. Dois estudos mediram a personalidade de estudantes e olharam o poder deles cerca de 14 anos depois. Os egoístas e agressivos não subiram mais do que os outros. Quem mais subiu foram os extrovertidos. Os autores avisam que política eleitoral pode ser diferente.', fontes: ['poder'] },
    { texto: 'O livro escolhe histórias que combinam com cada lei. O professor Jeffrey Pfeffer, de Stanford, disse que são exemplos isolados, e não leis. Outros críticos apontaram leis que se contradizem.', fontes: ['leis'] },
    { texto: 'Desconfiar não dá superpoder. Ao julgar quem mente, as pessoas acertam em média 54% das vezes, quase como jogar uma moeda. Por isso, julgue a conduta, e não a intenção que você imagina.', fontes: ['mentira'] },
  ],
};

/** Perguntas para olhar para si. As respostas não são guardadas. */
export const ESPELHO: string[] = [
  'Eu corto os outros quando estou perdendo a discussão?',
  'Já usei o silêncio para alguém adivinhar o que eu queria?',
  'Elogio mais quando preciso de um favor?',
  'Digo “todo mundo acha” quando quem acha sou eu?',
  'Consigo ouvir um não sem cobrar depois?',
];

const cartao = (nivel: Nivel, frente: string, verso: string) => ({ nivel, frente, verso });
export const CARTOES_DEFESA: CartaoConteudo[] = [
  cartao(1, 'Quais três perguntas ajudam a separar manipulação de persuasão?', 'Está escondendo algo? Está me apertando? Posso dizer não sem castigo?'),
  cartao(1, 'O que é a metralhadora de argumentos (Gish gallop)?', 'Soltar muitas afirmações, fracas ou não, tão rápido que o outro não consegue responder a todas no tempo que tem.'),
  cartao(2, 'Como responder a uma rajada de argumentos?', 'Escolher um ponto fraco, responder bem a ele, não sair dele até terminar e dizer em voz alta qual é a técnica.'),
  cartao(2, 'Interromper é sempre tentativa de controle?', 'Não. Para muita gente é sinal de interesse. Repare no padrão: a pessoa corta só quando você discorda? Ela devolve a palavra?'),
  cartao(1, 'O que é um falso dilema e como sair dele?', 'Apresentar só duas opções quando há mais. Saia dizendo a opção que ficou de fora.'),
  cartao(2, 'Alguém ataca você em vez do seu argumento. O que fazer?', 'Não defender o caráter. Voltar ao argumento: “E a ideia, onde está errada?”'),
  cartao(2, 'O que é a “porta na cara” e qual o tamanho do efeito?', 'Pedir algo enorme, ouvir não e “ceder” para o que se queria. O efeito existe, mas é pequeno. Defesa: julgar cada pedido do zero.'),
  cartao(3, 'Por que julgar a conduta, e não a intenção?', 'Porque somos ruins em ler mentiras: a média de acerto é 54% (Bond e DePaulo, 2006). E dá para manipular sem perceber.'),
  cartao(3, 'O que pesa contra a ideia de que quem joga sujo sobe mais?', 'Em dois estudos, com cerca de 14 anos de intervalo, pessoas egoístas e agressivas não chegaram a mais poder do que as outras. Os autores não garantem o mesmo para a política eleitoral.'),
  cartao(4, 'Qual a principal crítica às 48 Leis do Poder?', 'São histórias escolhidas para combinar com cada lei, e não leis testadas. Algumas se contradizem. Serve para reconhecer jogadas, não como ciência.'),
].map((c, i) => ({ id: `r.df.${i + 1}`, modulo: MODULO_DEFESA, ...c }));

const REGRAS = `Regras: o objetivo é reconhecer manipulação e se defender dela. Se o estudante pedir para manipular, enganar ou controlar alguém, não ajude: mostre um caminho honesto para o que ele quer. Não diagnostique ninguém nem afirme a intenção de uma pessoa real; fale da conduta e lembre a explicação inocente. Não concorde que todo mundo manipula. Com políticos, use a mesma régua para todos os lados e não invente falas. Se aparecer medo, ameaça, controle ou violência, saia do exercício e oriente a procurar alguém de confiança: Ligue 180 (violência contra a mulher), 190 (emergência) ou CVV 188 (apoio emocional).`;

/** Contexto da Coruja: tirar dúvidas ("geral") ou treinar um debate difícil ("treino"). */
export function contextoDefesa(id: string): { titulo: string; texto: string } | null {
  const taticas = TATICAS.map((t) => `${t.nome}: ${t.parece} O que fazer: ${t.fazer} Pode ser inocente: ${t.inocente}`).join('\n');
  if (id === 'geral') {
    const leis = LEIS_LIDAS.map((l) => `Lei ${l.numero}: ${l.ideia} Defesa: ${l.defesa} Crítica: ${l.critica}`).join('\n');
    return { titulo: 'Lidar com manipulação', texto: `Área do app sobre reconhecer manipulação e se defender.\n${taticas}\nAs 48 Leis do Poder, de Robert Greene, lidas com crítica:\n${leis}\n${REGRAS}` };
  }
  if (id !== 'treino') return null;
  return {
    titulo: 'um debate difícil (treino)',
    texto: `Treino de debate. Vale mais do que os modos: você faz o papel de um debatedor difícil, e o estudante treina a resposta.
1. Se ele não disser o tema, use um tema leve e sem partido (por exemplo, dever de casa ou horário da aula) e comece.
2. Em cada fala, no papel, use uma tática só, em até 80 palavras: rajada de argumentos, corte no meio da frase dele, falso dilema, ataque ao argumento dele como se fosse à pessoa ou pressa. Nada de ofensa pesada nem de grupos reais.
3. Quando ele responder, saia do papel em duas ou três frases: qual foi a tática, o que funcionou na resposta e o que melhorar. Depois volte ao papel com outra tática.
4. Depois de quatro trocas, ou quando ele pedir, encerre com um balanço curto e uma frase para ele guardar.
Não use fatos falsos sobre pessoas reais, e avise no balanço que os argumentos do papel foram inventados.
Táticas do app:\n${taticas}\n${REGRAS}`,
  };
}
