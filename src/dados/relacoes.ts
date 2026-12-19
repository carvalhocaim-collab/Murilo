// Relações: fichas dos amigos. Tudo fica só no aparelho.

/** Algo que a pessoa disse (fato) ou que você supõe (a confirmar). */
export type Nota = { id: string; texto: string; em: Date };

export const CATEGORIAS = [
  { id: 'comida', rotulo: 'Comida e bebida' },
  { id: 'musica', rotulo: 'Música' },
  { id: 'filme', rotulo: 'Filme, série e anime' },
  { id: 'jogo', rotulo: 'Jogo' },
  { id: 'esporte', rotulo: 'Esporte e time' },
  { id: 'hobby', rotulo: 'Hobby' },
  { id: 'lugar', rotulo: 'Lugar' },
  { id: 'presente', rotulo: 'Ideia de presente' },
  { id: 'assunto', rotulo: 'Assunto que ama' },
  { id: 'outro', rotulo: 'Outro' },
] as const;
export type Categoria = (typeof CATEGORIAS)[number]['id'];

export type Favorito = { id: string; categoria: Categoria; texto: string; em: Date };

/** Uma data que importa para a pessoa. dia = "MM-DD"; ano é opcional. */
export type DataImportante = { id: string; titulo: string; dia: string; ano?: number };

/** Uma conversa: o plano antes e o que você aprendeu depois. */
export type Conversa = { id: string; em: Date; plano: string; reflexao: string };

export type Pessoa = {
  id: string;
  nome: string;
  /** de onde vocês se conhecem, em poucas palavras */
  vinculo: string;
  cor: string;
  /** o que a pessoa disse ou mostrou: fatos */
  disse: Nota[];
  /** o que você acha: impressões a confirmar */
  acho: Nota[];
  favoritos: Favorito[];
  /** coisas que a pessoa não gosta ou que machucam */
  evitar: Nota[];
  datas: DataImportante[];
  conversas: Conversa[];
  criadaEm: Date;
  atualizadaEm: Date;
};

export const CORES = ['#2B5FB4', '#A84F2C', '#5E7A3A', '#7A5A12', '#6B3E8E', '#2E6F73', '#8E2F4F', '#5E4F40'];

export function novoId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function novaPessoa(nome: string, vinculo: string, indice: number): Pessoa {
  const agora = new Date();
  return {
    id: novoId(), nome: nome.trim(), vinculo: vinculo.trim(), cor: CORES[indice % CORES.length],
    disse: [], acho: [], favoritos: [], evitar: [], datas: [], conversas: [],
    criadaEm: agora, atualizadaEm: agora,
  };
}

export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

const DIA = 86400000;
const meiaNoite = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Dias até a próxima ocorrência de "MM-DD" (0 = hoje). */
export function diasAte(dia: string, hoje = new Date()): number {
  const [m, d] = dia.split('-').map(Number);
  const base = meiaNoite(hoje);
  let alvo = new Date(base.getFullYear(), m - 1, d);
  if (alvo < base) alvo = new Date(base.getFullYear() + 1, m - 1, d);
  return Math.round((alvo.getTime() - base.getTime()) / DIA);
}

export function diasDesde(d: Date, hoje = new Date()) {
  return Math.floor((meiaNoite(hoje).getTime() - meiaNoite(d).getTime()) / DIA);
}

export function ultimaConversa(p: Pessoa): Date | null {
  if (!p.conversas.length) return null;
  return p.conversas.reduce((a, c) => (c.em > a ? c.em : a), p.conversas[0].em);
}

export function proximaData(p: Pessoa, hoje = new Date()) {
  let melhor: { data: DataImportante; dias: number } | null = null;
  for (const data of p.datas) {
    const dias = diasAte(data.dia, hoje);
    if (!melhor || dias < melhor.dias) melhor = { data, dias };
  }
  return melhor;
}

export function quando(dias: number) {
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  return `em ${dias} dias`;
}

export function haQuanto(dias: number) {
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  if (dias < 30) return `há ${dias} dias`;
  const meses = Math.round(dias / 30);
  return meses <= 1 ? 'há um mês' : `há ${meses} meses`;
}

/** Linha curta que resume a situação da pessoa, para a lista. */
export function resumoPessoa(p: Pessoa, hoje = new Date()) {
  const prox = proximaData(p, hoje);
  if (prox && prox.dias <= 14) return `${prox.data.titulo} ${quando(prox.dias)}`;
  const ult = ultimaConversa(p);
  if (ult) return `Última conversa ${haQuanto(diasDesde(ult, hoje))}`;
  const total = p.disse.length + p.acho.length + p.favoritos.length;
  return total ? `${total} anotações` : 'Sem anotações ainda';
}

/**
 * Perguntas para conhecer melhor, em ordem de profundidade.
 * Inspiradas no método de Aron e colegas (1997): a proximidade cresce quando as
 * perguntas ficam mais pessoais aos poucos e os dois lados respondem.
 */
export const PERGUNTAS = [
  { nivel: 'Leves', itens: [
    'O que foi a melhor parte da sua semana?',
    'Tem alguma coisa que você está curtindo muito ultimamente? Série, música, jogo?',
    'Se você tivesse um dia livre amanhã, o que faria?',
    'Qual comida você nunca recusa?',
    'Qual foi o último lugar novo que você conheceu e gostou?',
  ] },
  { nivel: 'Médias', itens: [
    'Tem alguma coisa que você quer muito fazer e ainda não fez? Por quê?',
    'O que você faz quando precisa recarregar as energias?',
    'Que conselho você daria para você mesmo de alguns anos atrás?',
    'Do que você mais se orgulha que pouca gente sabe?',
    'Como você gosta que as pessoas te apoiem quando está mal: conversando, distraindo ou dando espaço?',
  ] },
  { nivel: 'Profundas', itens: [
    'O que a nossa amizade significa para você?',
    'Tem alguma coisa que eu faço que te incomoda e você nunca falou?',
    'Qual foi um momento difícil que te mudou?',
    'O que você gostaria que as pessoas entendessem melhor sobre você?',
  ] },
];

/** Dicas que valem para qualquer conversa, cada uma com a pesquisa que a apoia. */
export const PRINCIPIOS = [
  {
    titulo: 'Pergunte em vez de adivinhar',
    texto: 'Tentar se colocar no lugar do outro quase não melhora o quanto acertamos o que ele pensa. Perguntar e ouvir a resposta melhora muito.',
    fonte: 'Eyal, Steffel e Epley, 2018',
  },
  {
    titulo: 'Comemore as boas notícias',
    texto: 'Quando alguém conta algo bom, responder com interesse ativo (perguntar detalhes, mostrar alegria) fortalece a relação mais do que só dizer “legal”.',
    fonte: 'Gable, Reis, Impett e Asher, 2004',
  },
  {
    titulo: 'Mostre que entendeu',
    texto: 'As pessoas se sentem próximas quando percebem que foram entendidas, valorizadas e cuidadas. Repetir com suas palavras o que ouviu ajuda nisso.',
    fonte: 'Reis e Shaver; Reis e Clark, responsividade percebida',
  },
  {
    titulo: 'Mande a mensagem',
    texto: 'Quem recebe um “lembrei de você” gosta bem mais do que quem manda imagina, ainda mais quando o contato é uma surpresa.',
    fonte: 'Liu, Rim, Min e Min, 2023',
  },
  {
    titulo: 'Elogie de verdade',
    texto: 'Subestimamos o quanto um elogio sincero alegra o outro, e por isso elogiamos menos do que deveríamos.',
    fonte: 'Zhao e Epley, 2021',
  },
  {
    titulo: 'Amizade é tempo junto',
    texto: 'Num estudo com adultos, virar amigo levou por volta de 50 horas juntos, e virar amigo próximo, mais de 200. Conversa e diversão contam mais que tempo só no mesmo lugar.',
    fonte: 'Hall, Universidade do Kansas, 2018',
  },
];

export type Sugestao = { texto: string; tipo: 'data' | 'confirmar' | 'contato' | 'favorito' | 'conhecer' | 'reflexao' };

/** Sugestões para a próxima conversa, a partir da ficha. Regras simples e explicáveis, sem IA. */
export function sugestoes(p: Pessoa, hoje = new Date()): Sugestao[] {
  const s: Sugestao[] = [];
  const prox = proximaData(p, hoje);
  if (prox && prox.dias <= 14) {
    const ideia = p.favoritos.find((f) => f.categoria === 'presente') ?? p.favoritos[0];
    s.push({
      tipo: 'data',
      texto: `${prox.data.titulo} ${quando(prox.dias)}.` + (ideia ? ` Uma ideia a partir dos favoritos: ${ideia.texto}.` : ' Ainda não há favoritos anotados para dar uma ideia de presente.'),
    });
  }
  if (p.acho.length) {
    const nota = p.acho[p.acho.length - 1];
    s.push({ tipo: 'confirmar', texto: `Você anotou que acha: “${nota.texto}”. Em vez de supor, encontre um jeito leve de perguntar e ouvir.` });
  }
  const ult = ultimaConversa(p);
  if (ult && diasDesde(ult, hoje) >= 21) {
    s.push({ tipo: 'contato', texto: `A última conversa anotada foi ${haQuanto(diasDesde(ult, hoje))}. Uma mensagem curta de “lembrei de você” costuma ser bem recebida.` });
  }
  const ultimaReflexao = [...p.conversas].sort((a, b) => b.em.getTime() - a.em.getTime())[0];
  if (ultimaReflexao?.reflexao.trim()) {
    s.push({ tipo: 'reflexao', texto: `Da última vez você anotou: “${ultimaReflexao.reflexao.trim()}”. Retome o assunto e pergunte como ficou.` });
  }
  const assuntos = p.favoritos.filter((f) => f.categoria !== 'presente');
  if (assuntos.length) {
    const f = assuntos[hoje.getDate() % assuntos.length];
    s.push({ tipo: 'favorito', texto: `Puxe um assunto que a pessoa curte: ${f.texto}. Pergunte o que há de novo nisso.` });
  }
  if (p.disse.length + p.favoritos.length < 3) {
    s.push({ tipo: 'conhecer', texto: 'Você ainda sabe pouco desta pessoa. Escolha uma pergunta leve da lista abaixo e anote o que descobrir.' });
  }
  return s;
}
