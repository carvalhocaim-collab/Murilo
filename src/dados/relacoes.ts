import { GUIAS, type TipoVinculo } from './vinculos';
import type { Circulo, RespostaMapa } from './aproximar';
import type { JeitoFalar } from './jeitoFalar';
import type { Retrato } from './retrato';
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
export type Conversa = { id: string; em: Date; plano: string; reflexao: string; /** de 1 (distante) a 5 (muito próximo) */ proximidade?: number };

export type Previsao = {
  id: string;
  pergunta: string;
  previsao: string;
  em: Date;
  resposta?: string;
  resultado?: 'acertei' | 'quase' | 'errei';
  conferidaEm?: Date;
};

export type MissaoFeita = { id: string; em: Date; nota?: string };

export type Pessoa = {
  id: string;
  nome: string;
  /** de onde vocês se conhecem, em poucas palavras */
  vinculo: string;
  /** amor, amizade, mãe ou pai, irmãos…: muda a abordagem, os livros e o conselheiro */
  tipo?: TipoVinculo;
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
  /** missões do plano de aproximação já feitas */
  missoes?: MissaoFeita[];
  /** diário de gratidão: o que a pessoa fez e você agradece */
  gratidao?: Nota[];
  /** limites que você quer combinar com a pessoa */
  limites?: Nota[];
  /** retrato de personalidade: a sua hipótese sobre a pessoa */
  retrato?: Retrato;
  /** jogo "Prever e conferir" */
  previsoes?: Previsao[];
  /** Mapa do amor: palpites e respostas sobre o mundo da pessoa */
  mapa?: RespostaMapa[];
  /** círculo de proximidade escolhido (1 = mais próximos) */
  circulo?: Circulo;
  /** como a pessoa escreve: exemplos guardados, leitura da IA e pistas */
  jeito?: JeitoFalar;
  /** você mandou mensagem e está sem resposta: desde quando, e se já mandou uma mensagem leve */
  aguardando?: { desde: Date; leveEm?: Date };
  /** perguntar depois sobre algo que a pessoa contou que ia acontecer */
  lembretes?: import('./lembrar').Lembrete[];
  /** o que você achou das sugestões que fez: o app repete o que aproxima */
  retornos?: import('./caminho').Retorno[];
  /** horários em que a pessoa costuma estar livre, marcados por você */
  rotina?: import('./horarios').Rotina;
  /** dias em que vocês conversaram, marcados com um toque em "Falei hoje" */
  contatos?: Date[];
  criadaEm: Date;
  atualizadaEm: Date;
};

export const CORES = ['#2B5FB4', '#A84F2C', '#5E7A3A', '#7A5A12', '#6B3E8E', '#2E6F73', '#8E2F4F', '#5E4F40'];

export function novoId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function novaPessoa(nome: string, vinculo: string, indice: number, tipo?: TipoVinculo): Pessoa {
  const agora = new Date();
  return {
    id: novoId(), nome: nome.trim(), vinculo: vinculo.trim(), ...(tipo ? { tipo } : {}), cor: CORES[indice % CORES.length],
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

/** A conversa mais recente que o app conhece: diário, "Falei hoje" ou a última mensagem da conversa importada. */
export function ultimaConversa(p: Pessoa): Date | null {
  const datas = [
    ...p.conversas.map((c) => c.em),
    ...(p.contatos ?? []),
    ...(p.jeito?.conversa?.ultima ? [p.jeito.conversa.ultima] : []),
  ].map((d) => new Date(d)).filter((d) => !Number.isNaN(d.getTime()));
  if (!datas.length) return null;
  return datas.reduce((a, d) => (d > a ? d : a));
}

const mesmoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** Vocês já conversaram hoje (marcado em "Falei hoje")? */
export function falouHoje(p: Pessoa, hoje = new Date()): boolean {
  return (p.contatos ?? []).some((d) => mesmoDia(new Date(d), hoje));
}

/** Marca ou desmarca que vocês conversaram hoje. Guarda só a data, nada do que foi dito. */
export function marcarFalei(p: Pessoa, agora = new Date()): Pessoa {
  const lista = (p.contatos ?? []).map((d) => new Date(d));
  const contatos = falouHoje(p, agora) ? lista.filter((d) => !mesmoDia(d, agora)) : [...lista, agora].slice(-120);
  // falou com a pessoa: o "sem resposta" deixa de valer
  return { ...p, contatos, aguardando: falouHoje(p, agora) ? p.aguardando : undefined };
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
  {
    titulo: 'Responda aos chamados',
    texto: 'Um “oi”, um meme ou um “olha isso” é um pedido de atenção. Responder com interesse aproxima; ignorar afasta. Foi estudado em casais e vale como guia para amizades.',
    fonte: 'Driver e Gottman, 2004',
  },
  {
    titulo: 'Continue o assunto do outro',
    texto: 'Quem faz perguntas, principalmente perguntas que seguem o que o outro acabou de dizer, é visto como mais simpático.',
    fonte: 'Huang, Yeomans, Brooks, Minson e Gino, 2017',
  },
  {
    titulo: 'Presente: o gesto vale mais que o preço',
    texto: 'Quem dá acha que um presente caro gera mais gratidão; quem recebe quase não liga para o preço. Bom para tirar o peso de quem está sem dinheiro.',
    fonte: 'Flynn e Adams, 2009',
  },
];

/** Livros sobre amizade e conversa, com o quanto cada um se apoia em pesquisa. */
export const LIVROS = [
  { titulo: 'Ética a Nicômaco, livros VIII e IX', autor: 'Aristóteles', ideia: 'Há amizades por utilidade, por prazer e pelo bem do outro. A terceira é a mais duradoura e pede tempo e convivência.', evidencia: 'Filosofia: serve para pensar, não é pesquisa.' },
  { titulo: 'Tornar-se Pessoa (1961)', autor: 'Carl Rogers', ideia: 'Escutar de verdade é tentar entender o mundo do outro sem julgar.', evidencia: 'A escuta ativa tem bom apoio em estudos posteriores.' },
  { titulo: 'The Relationship Cure (2001)', autor: 'John Gottman e Joan DeClaire', ideia: 'Leva a ideia dos “chamados” para amizades, família e trabalho.', evidencia: 'Baseado na pesquisa do autor com casais.' },
  { titulo: 'Amigos (2021)', autor: 'Robin Dunbar', ideia: 'Temos poucos amigos próximos, e eles se afastam sem contato regular.', evidencia: 'Escrito por pesquisador, com base em estudos.' },
  { titulo: 'Comunicação Não Violenta (1999)', autor: 'Marshall Rosenberg', ideia: 'Em conversas difíceis: diga o que observou, o que sentiu, do que precisa e faça um pedido.', evidencia: 'Útil na prática; poucos estudos, de qualidade variada.' },
  { titulo: 'Como Fazer Amigos e Influenciar Pessoas (1936)', autor: 'Dale Carnegie', ideia: 'Mostre interesse real e lembre o nome das pessoas.', evidencia: 'Autoajuda baseada em histórias. Alguns conselhos batem com a ciência; outros são sobre convencer.' },
];

/** Hábitos que travam conversas por mensagem, com um jeito melhor de fazer. */
export const CONSTRUIR_CONVERSA = [
  { trava: 'Chamar só pelo nome e esperar', exemplo: '“Fulano” … “Opa” … e o assunto não vem.', melhor: 'Mande o nome e o assunto juntos: “Fulano, vi aquele filme e quero saber o que você achou do final.”' },
  { trava: 'Abrir um assunto e não terminar', exemplo: '“Posso te perguntar uma coisa?” … “Manda” … e a pergunta nunca chega.', melhor: 'Escreva a pergunta inteira de uma vez. Se desistiu, avise: “Esquece, depois te conto.”' },
  { trava: 'Não voltar ao que a pessoa contou', exemplo: 'A pessoa disse que estava com dor de cabeça e ninguém perguntou depois.', melhor: 'No dia seguinte: “Melhorou?” Retomar mostra que você ouviu.' },
  { trava: 'Ideia picada em muitas mensagens', exemplo: 'Nove mensagens seguidas para uma frase.', melhor: 'Junte numa ou duas mensagens. Fica mais fácil de responder.' },
  { trava: 'Responder só “legal” a uma notícia', exemplo: 'A pessoa conta um plano e a resposta é “blz”.', melhor: 'Pergunte um detalhe: “E aí, como foi? Conta mais!”' },
  { trava: 'Assunto profundo jogado solto', exemplo: '“Eleições.” e mais nada.', melhor: 'Traga sua opinião e uma pergunta aberta: “Eu acho que…, e você, o que pensa?”' },
];

/** Jeitos respeitosos de descobrir o que a pessoa não gosta. */
export const DESCOBRIR_EVITAR = {
  leves: [
    'Puxe pelo avesso de um gosto: “Qual personagem dessa série você não suporta?”',
    '“Qual filme que todo mundo ama e você acha ruim?”',
    '“Tem jogo que você odeia jogar com a gente?”',
    '“Comida que você não come de jeito nenhum?”',
  ],
  amizade: [
    '“Tem alguma brincadeira do grupo que você não curte?”',
    '“Quando você está mal, prefere que a gente chame ou que te deixe em paz?”',
    '“Tem alguma coisa que eu faço que te incomoda e você nunca falou?”',
  ],
  cuidados: [
    'Depois de um programa juntos, pergunte: “Curtiu? Mudaria alguma coisa?”',
    'Se a pessoa mudar de assunto ou responder curto, anote como “Eu acho”, não como fato.',
    'Para presente, tudo bem pedir ideia a amigos em comum. Para saber o que a pessoa sente, pergunte a ela.',
    'O que a pessoa contar em confiança fica com você.',
    'Uma pergunta por conversa basta. Responda também.',
  ],
};

/** Perguntas para você lembrar mais sobre a pessoa, começando pelo que falta na ficha. */
export function perguntasParaLembrar(p: Pessoa): string[] {
  const q: string[] = [];
  const temData = (t: string) => p.datas.some((d) => d.titulo.toLowerCase().includes(t));
  if (!temData('anivers')) q.push(`Quando é o aniversário de ${p.nome}?`);
  if (!p.vinculo) q.push('Como vocês se conheceram, e há quanto tempo?');
  const cats = new Set(p.favoritos.map((f) => f.categoria));
  if (!cats.has('comida')) q.push('Qual comida ou lanche a pessoa sempre pede?');
  if (!cats.has('musica')) q.push('Que música a pessoa escuta?');
  if (!cats.has('presente')) q.push('O que você já deu ou daria de presente? Por quê?');
  if (!p.evitar.length) q.push('Alguma vez a pessoa reclamou de alguma coisa ou de alguém? Do quê?');
  q.push(
    'Quando está mal, a pessoa prefere conversar, se distrair ou ficar sozinha?',
    'O que a pessoa está fazendo agora: estudo, curso, trabalho, um projeto?',
    'O que a pessoa já fez por você que você lembra até hoje?',
    'Qual foi o melhor momento de vocês juntos?',
  );
  return q;
}

// ---- Importar e exportar uma ficha ----

const DATAS_FICHA = new Set(['em', 'criadaEm', 'atualizadaEm']);

/** Arquivo de uma ficha só, para levar de um aparelho a outro ou receber pronta. */
export function exportarFicha(p: Pessoa) {
  return JSON.stringify({ app: 'centro-de-estudos-do-rascunho', tipo: 'ficha', pessoa: p }, null, 1);
}

type NotaEntrada = string | { texto: string; em?: Date | string };
const paraNota = (n: NotaEntrada, agora: Date): Nota =>
  typeof n === 'string'
    ? { id: novoId(), texto: n.trim(), em: agora }
    : { id: novoId(), texto: String(n.texto).trim(), em: n.em ? new Date(n.em) : agora };

const TIPOS = new Set<unknown>(GUIAS.map((g) => g.id));

/** Lê um arquivo de ficha. Aceita notas como texto simples, para a ficha poder ser escrita à mão. */
export function lerFicha(texto: string, agora = new Date()): Pessoa {
  const d = JSON.parse(texto, (k, v) => (DATAS_FICHA.has(k) && typeof v === 'string' ? new Date(v) : v));
  if (d?.app !== 'centro-de-estudos-do-rascunho' || d.tipo !== 'ficha' || !d.pessoa?.nome)
    throw new Error('Este arquivo não é uma ficha de Relações.');
  const e = d.pessoa;
  const lista = (x: unknown) => (Array.isArray(x) ? x : []);
  const cats = new Set<string>(CATEGORIAS.map((c) => c.id));
  const p = novaPessoa(String(e.nome), String(e.vinculo ?? ''), 0);
  if (typeof e.cor === 'string') p.cor = e.cor;
  if (TIPOS.has(e.tipo)) p.tipo = e.tipo;
  p.disse = lista(e.disse).map((n: NotaEntrada) => paraNota(n, agora)).filter((n) => n.texto);
  p.acho = lista(e.acho).map((n: NotaEntrada) => paraNota(n, agora)).filter((n) => n.texto);
  p.evitar = lista(e.evitar).map((n: NotaEntrada) => paraNota(n, agora)).filter((n) => n.texto);
  if (e.retrato && Array.isArray(e.retrato.respostas)) {
    p.retrato = { respostas: e.retrato.respostas.map((v: unknown) => (typeof v === 'number' && v >= 0 && v <= 5 ? v : 0)), pistas: e.retrato.pistas ?? {}, em: e.retrato.em ? new Date(e.retrato.em) : agora };
  }
  if (Array.isArray(e.previsoes)) {
    p.previsoes = e.previsoes.filter((x: Previsao) => x?.pergunta && x?.previsao).map((x: Previsao) => ({ ...x, id: novoId(), em: x.em ? new Date(x.em) : agora, ...(x.conferidaEm ? { conferidaEm: new Date(x.conferidaEm) } : {}) }));
  }
  if (Array.isArray(e.mapa)) {
    p.mapa = e.mapa.filter((x: RespostaMapa) => x?.id && x?.palpite).map((x: RespostaMapa) => ({
      id: String(x.id), palpite: String(x.palpite), em: x.em ? new Date(x.em) : agora,
      ...(x.resposta ? { resposta: String(x.resposta) } : {}),
      ...(x.resultado && ['acertei', 'quase', 'errei'].includes(x.resultado) ? { resultado: x.resultado } : {}),
      ...(x.conferidaEm ? { conferidaEm: new Date(x.conferidaEm) } : {}),
    }));
  }
  if ([1, 2, 3, 4].includes(e.circulo)) p.circulo = e.circulo;
  if (e.jeito && Array.isArray(e.jeito.exemplos)) {
    const fontes = new Set(['texto', 'audio', 'print']);
    p.jeito = {
      exemplos: e.jeito.exemplos.filter((x: { texto?: unknown }) => typeof x?.texto === 'string' && x.texto.trim())
        .map((x: { texto: string; fonte?: string; em?: Date }) => ({ id: novoId(), texto: x.texto.trim(), fonte: (fontes.has(x.fonte ?? '') ? x.fonte : 'texto') as 'texto', em: x.em ? new Date(x.em) : agora })),
      ...(e.jeito.leitura?.resumo ? { leitura: { resumo: String(e.jeito.leitura.resumo), dicas: Array.isArray(e.jeito.leitura.dicas) ? e.jeito.leitura.dicas.map(String) : [], em: e.jeito.leitura.em ? new Date(e.jeito.leitura.em) : agora } } : {}),
      ...(Array.isArray(e.jeito.pistas) ? { pistas: e.jeito.pistas.filter((x: { traco?: string; trecho?: string }) => x?.traco && x?.trecho).map((x: object) => ({ ...x, id: novoId() })) } : {}),
    };
  }
  for (const k of ['gratidao', 'limites'] as const) {
    const notas = lista(e[k]).map((n: NotaEntrada) => paraNota(n, agora)).filter((n) => n.texto);
    if (notas.length) p[k] = notas;
  }
  p.favoritos = lista(e.favoritos)
    .map((f: { categoria?: string; texto: string; em?: Date }) => ({
      ...paraNota(f, agora),
      categoria: (cats.has(f.categoria ?? '') ? f.categoria : 'outro') as Categoria,
    }))
    .filter((f) => f.texto);
  p.datas = lista(e.datas)
    .filter((x: DataImportante) => x?.titulo && /^\d{2}-\d{2}$/.test(x.dia))
    .map((x: DataImportante) => ({ id: novoId(), titulo: x.titulo, dia: x.dia, ...(x.ano ? { ano: x.ano } : {}) }));
  p.conversas = lista(e.conversas).map((c: Conversa) => ({
    id: novoId(), em: c.em ? new Date(c.em) : agora, plano: c.plano ?? '', reflexao: c.reflexao ?? '',
  }));
  return p;
}

/** Junta uma ficha importada a uma que já existe, sem repetir anotações. */
export function juntarFichas(atual: Pessoa, nova: Pessoa): Pessoa {
  const junta = <T extends { texto: string }>(a: T[], b: T[]) => {
    const vistos = new Set(a.map((x) => x.texto.toLowerCase()));
    return [...a, ...b.filter((x) => !vistos.has(x.texto.toLowerCase()))];
  };
  const datasVistas = new Set(atual.datas.map((d) => `${d.titulo.toLowerCase()}|${d.dia}`));
  return {
    ...atual,
    vinculo: atual.vinculo || nova.vinculo,
    tipo: atual.tipo ?? nova.tipo,
    disse: junta(atual.disse, nova.disse),
    acho: junta(atual.acho, nova.acho),
    evitar: junta(atual.evitar, nova.evitar),
    gratidao: junta(atual.gratidao ?? [], nova.gratidao ?? []),
    limites: junta(atual.limites ?? [], nova.limites ?? []),
    retrato: atual.retrato ?? nova.retrato,
    previsoes: [...(atual.previsoes ?? []), ...(nova.previsoes ?? []).filter((x) => !(atual.previsoes ?? []).some((y) => y.pergunta === x.pergunta && y.previsao === x.previsao))],
    mapa: [...(atual.mapa ?? []), ...(nova.mapa ?? []).filter((x) => !(atual.mapa ?? []).some((y) => y.id === x.id))],
    circulo: atual.circulo ?? nova.circulo,
    jeito: !nova.jeito ? atual.jeito : !atual.jeito ? nova.jeito : {
      ...atual.jeito,
      exemplos: [...atual.jeito.exemplos, ...nova.jeito.exemplos.filter((x) => !atual.jeito!.exemplos.some((y) => y.texto === x.texto))],
      leitura: atual.jeito.leitura ?? nova.jeito.leitura,
      pistas: [...(atual.jeito.pistas ?? []), ...(nova.jeito.pistas ?? []).filter((x) => !(atual.jeito!.pistas ?? []).some((y) => y.traco === x.traco && y.trecho === x.trecho))],
    },
    favoritos: junta(atual.favoritos, nova.favoritos),
    datas: [...atual.datas, ...nova.datas.filter((d) => !datasVistas.has(`${d.titulo.toLowerCase()}|${d.dia}`))],
    conversas: [...atual.conversas, ...nova.conversas.filter((x) => !atual.conversas.some((y) => y.plano === x.plano && y.reflexao === x.reflexao))],
    ...(atual.contatos || nova.contatos ? {
      contatos: [...(atual.contatos ?? []), ...(nova.contatos ?? []).filter((d) => !(atual.contatos ?? []).some((x) => new Date(x).toDateString() === new Date(d).toDateString()))].map((d) => new Date(d)),
    } : {}),
  };
}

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


// ---- Plano de aproximação ----

export type Canal = 'pessoalmente' | 'chamada' | 'audio' | 'mensagem' | 'redes';

/** Para que serve cada jeito de conversar. Ordem: do que mais aproxima ao que menos aproxima. */
export const CANAIS: { id: Canal; nome: string; bom: string; cuidado: string }[] = [
  { id: 'pessoalmente', nome: 'Pessoalmente', bom: 'É o que mais aproxima. Fazer algo juntos (jogar, montar, assistir) dá assunto sem esforço.', cuidado: 'Celular de lado enquanto estiverem juntos.' },
  { id: 'chamada', nome: 'Ligação ou chamada de vídeo', bom: 'Ouvir a voz aproxima bem mais que texto, e a ligação costuma ser menos estranha do que a gente teme.', cuidado: 'Combine antes por mensagem: “posso te ligar rapidinho?”' },
  { id: 'audio', nome: 'Áudio', bom: 'Leva o tom de voz e o carinho que o texto perde. Bom para contar uma história ou explicar um sentimento.', cuidado: 'Curto: até um minuto.' },
  { id: 'mensagem', nome: 'Mensagem de texto', bom: 'Ótima para combinar, lembrar e mandar um “pensei em você”.', cuidado: 'Ruim para assunto sério: o tom se perde. Termine o que começar.' },
  { id: 'redes', nome: 'Instagram e TikTok', bom: 'Mandar um vídeo é um “lembrei de você”. Conta quando vai direto para a pessoa com um comentário seu.', cuidado: 'Só curtir ou rolar o perfil dela não aproxima. Não substitui conversa.' },
];

export type Missao = { id: string; texto: string; canal: Canal; porque: string };
export type Fase = { id: string; titulo: string; objetivo: string; missoes: Missao[] };

/** Quatro fases, uma por semana. Cada missão é pequena e vem com o motivo. */
export const FASES: Fase[] = [
  { id: 'reconectar', titulo: 'Reconectar', objetivo: 'Mostrar que você se lembra da pessoa, sem pedir nada em troca.', missoes: [
    { id: 'lembrei', canal: 'redes', texto: 'Mande um vídeo ou meme sobre {fav} com uma frase sua: “lembrei de você por causa disso”.', porque: 'Quem recebe um “lembrei de você” gosta mais do que quem manda imagina (Liu e colegas, 2022).' },
    { id: 'agradecer', canal: 'mensagem', texto: 'Agradeça uma coisa concreta que {nome} já fez por você, com o exemplo.', porque: 'Agradecer com detalhe mostra que você notou. É responsividade (Reis e Shaver).' },
    { id: 'continuar', canal: 'mensagem', texto: 'Volte a algo que {nome} contou e pergunte como ficou.', porque: 'Perguntas de continuação aumentam a simpatia (Huang e colegas, 2017).' },
  ] },
  { id: 'escutar', titulo: 'Escutar', objetivo: 'Trocar texto por voz e ouvir mais do que falar.', missoes: [
    { id: 'voz', canal: 'audio', texto: 'Em vez de várias mensagens, mande um áudio curto ou peça para ligar.', porque: 'A voz cria mais ligação que o texto, e a ligação é menos estranha do que tememos (Kumar e Epley, 2021).' },
    { id: 'escuta', canal: 'chamada', texto: 'Pergunte de algo difícil para {nome} e só escute, sem dar conselho logo.', porque: 'Escuta sem julgamento é o centro da proximidade (Carl Rogers; Reis e Shaver).' },
    { id: 'descobrir', canal: 'mensagem', texto: 'Descubra uma coisa nova sobre {nome} e guarde na ficha.', porque: 'Perguntar acerta mais que adivinhar (Eyal, Steffel e Epley, 2018).' },
  ] },
  { id: 'juntos', titulo: 'Fazer juntos', objetivo: 'Transformar conversa em tempo junto.', missoes: [
    { id: 'combinar', canal: 'pessoalmente', texto: 'Combine um programa com dia e hora marcados, ligado a {fav}.', porque: 'Amizade cresce com horas juntos, principalmente se divertindo (Hall, 2019).' },
    { id: 'mundo', canal: 'redes', texto: 'Assista ou jogue algo que {nome} ama e conte o que você achou.', porque: 'Interesse real pelo mundo do outro vira assunto e mostra cuidado.' },
    { id: 'celular', canal: 'pessoalmente', texto: 'No encontro, deixe o celular de lado por pelo menos uma hora.', porque: 'Num estudo, só ter o celular à vista deixou a conversa menos próxima (Przybylski e Weinstein, 2013). Outros estudos acharam efeito menor.' },
  ] },
  { id: 'aprofundar', titulo: 'Aprofundar', objetivo: 'Ir um pouco além do dia a dia, dos dois lados.', missoes: [
    { id: 'pergunta', canal: 'pessoalmente', texto: 'Faça uma pergunta média da lista e responda também.', porque: 'A proximidade cresce quando os dois se abrem aos poucos (Aron e colegas, 1997).' },
    { id: 'elogio', canal: 'mensagem', texto: 'Elogie algo que {nome} criou ou fez, dizendo o que você gostou.', porque: 'Subestimamos o quanto um elogio alegra (Zhao e Epley, 2021).' },
    { id: 'retorno', canal: 'mensagem', texto: 'Depois de um programa juntos, pergunte: “Curtiu? Mudaria alguma coisa?”', porque: 'É o jeito mais simples de descobrir o que a pessoa não gosta.' },
  ] },
];

export const TOTAL_MISSOES = FASES.reduce((n, f) => n + f.missoes.length, 0);

/** Troca {nome} e {fav} pelo nome e por um favorito da pessoa. */
export function textoMissao(m: Missao, p: Pessoa) {
  const ordem: Categoria[] = ['filme', 'jogo', 'assunto', 'musica', 'esporte', 'lugar'];
  const favs = ordem.flatMap((c) => p.favoritos.filter((f) => f.categoria === c));
  const fav = favs.length ? favs[(m.id.length + favs.length) % favs.length].texto.replace(/\s*\([^)]*\)/g, '') : 'algo que a pessoa curte';
  return m.texto.replaceAll('{nome}', p.nome).replaceAll('{fav}', fav);
}

export function progressoPlano(p: Pessoa) {
  const feitas = new Set((p.missoes ?? []).map((m) => m.id));
  const fases = FASES.map((f) => ({ fase: f, feitas: f.missoes.filter((m) => feitas.has(m.id)).length }));
  const atual = fases.find((x) => x.feitas < x.fase.missoes.length)?.fase ?? FASES[FASES.length - 1];
  return { feitas: feitas.size, total: TOTAL_MISSOES, fases, atual };
}

// ---- Hoje nas Relações (cartão do Início) ----

export type ItemHoje = { pessoa: Pessoa; texto: string; tipo: 'data' | 'missao' | 'contato' };

/** Até três lembretes para hoje: datas próximas, a próxima missão do plano e quem está sem contato. */
export function hojeNasRelacoes(pessoas: Pessoa[], hoje = new Date()): ItemHoje[] {
  const itens: ItemHoje[] = [];
  const datas = pessoas
    .map((p) => ({ p, prox: proximaData(p, hoje) }))
    .filter((x) => x.prox && x.prox.dias <= 14)
    .sort((a, b) => a.prox!.dias - b.prox!.dias);
  for (const { p, prox } of datas.slice(0, 2)) itens.push({ pessoa: p, tipo: 'data', texto: `${prox!.data.titulo} de ${p.nome} ${quando(prox!.dias)}` });

  // a missão de quem está com o plano mais adiantado, sem terminar; senão, de quem foi anotado por último
  const emAndamento = pessoas
    .map((p) => ({ p, prog: progressoPlano(p) }))
    .filter((x) => x.prog.feitas < x.prog.total)
    .sort((a, b) => b.prog.feitas - a.prog.feitas || b.p.atualizadaEm.getTime() - a.p.atualizadaEm.getTime());
  const alvo = emAndamento[0];
  if (alvo) {
    const feitas = new Set((alvo.p.missoes ?? []).map((m) => m.id));
    const m = alvo.prog.atual.missoes.find((x) => !feitas.has(x.id));
    if (m) itens.push({ pessoa: alvo.p, tipo: 'missao', texto: `${alvo.p.nome}: ${textoMissao(m, alvo.p)}` });
  }
  const sem = pessoas
    .map((p) => ({ p, ult: ultimaConversa(p) }))
    .filter((x) => x.ult && diasDesde(x.ult, hoje) >= 21)
    .sort((a, b) => a.ult!.getTime() - b.ult!.getTime())[0];
  if (sem) itens.push({ pessoa: sem.p, tipo: 'contato', texto: `Faz ${diasDesde(sem.ult!, hoje)} dias que você não registra conversa com ${sem.p.nome}` });
  return itens.slice(0, 3);
}

// ---- Ideias de presente e programa ----

export type Preco = 0 | 1 | 2;
export const PRECOS: { id: Preco; rotulo: string }[] = [
  { id: 0, rotulo: 'De graça' },
  { id: 1, rotulo: 'Barato' },
  { id: 2, rotulo: 'Pode gastar um pouco' },
];
export type Ideia = { texto: string; tipo: 'presente' | 'programa'; preco: Preco; de?: string };

const limpar = (t: string) => t.replace(/\s*\([^)]*\)/g, '').replace(/^(gosta de|cor favorita:)\s*/i, '').trim();

/** Ideias montadas a partir dos favoritos. Regras simples: cada tipo de favorito sugere alguns jeitos de usar. */
export function ideias(p: Pessoa): Ideia[] {
  const out: Ideia[] = [];
  const add = (texto: string, tipo: Ideia['tipo'], preco: Preco, de?: string) => {
    if (!out.some((i) => i.texto === texto)) out.push({ texto, tipo, preco, de });
  };
  for (const f of p.favoritos) {
    const x = limpar(f.texto);
    if (/em geral/i.test(x)) continue;
    switch (f.categoria) {
      case 'filme':
        add(`Sessão de ${x} juntos, com pipoca`, 'programa', 0, x);
        add(`Um chaveiro, adesivo ou pôster de ${x}`, 'presente', 1, x);
        break;
      case 'jogo':
        add(`Uma noite de ${x} juntos, marcada com dia e hora`, 'programa', 0, x);
        add(`Um item ou skin de ${x} que a pessoa queira`, 'presente', 2, x);
        break;
      case 'hobby':
        add(`Fazer ${x.toLowerCase()} juntos uma tarde`, 'programa', 0, x);
        add(`Material para ${x.toLowerCase()}`, 'presente', 1, x);
        break;
      case 'assunto':
        add(`Um vídeo ou episódio sobre ${x} para assistirem e conversarem depois`, 'programa', 0, x);
        add(`Um livro sobre ${x}`, 'presente', 2, x);
        break;
      case 'musica':
        add(`Uma playlist feita por você com ${x}`, 'presente', 0, x);
        break;
      case 'comida':
        add(`${x} num dia comum, sem motivo`, 'presente', 1, x);
        break;
      case 'lugar':
        add(`Um passeio a ${x}`, 'programa', 1, x);
        break;
      case 'presente':
        add(x, 'presente', 2, 'ideia anotada');
        break;
      case 'outro':
        if (/cor/i.test(f.texto)) add(`Um cartão ou embrulho em ${x.toLowerCase()}`, 'presente', 0, x);
        break;
    }
  }
  add(`Uma carta à mão dizendo o que ${p.nome} significa para você, com exemplos`, 'presente', 0);
  add('Uma foto de vocês impressa, com uma frase atrás', 'presente', 1);
  return out;
}

// ---- Cartões de treino (entram nas revisões) ----

export const CARTOES_RELACOES = [
  { id: 'r.perguntar', frente: 'Para saber o que alguém pensa ou sente, o que funciona melhor: imaginar ou perguntar?', verso: 'Perguntar e ouvir. Imaginar o ponto de vista do outro quase não melhora o acerto (Eyal, Steffel e Epley, 2018).' },
  { id: 'r.continuacao', frente: 'Que tipo de pergunta mais aumenta a simpatia numa conversa?', verso: 'A pergunta de continuação: a que segue o que a pessoa acabou de dizer (Huang e colegas, 2017).' },
  { id: 'r.boa-noticia', frente: 'Alguém te conta uma boa notícia. Que resposta aproxima mais?', verso: 'Interesse ativo: perguntar detalhes e mostrar alegria. Um “legal” seco afasta (Gable e colegas, 2004).' },
  { id: 'r.chamado', frente: 'O que é um “chamado” numa relação, e o que fazer com ele?', verso: 'Um pedido de atenção, como um “olha isso” ou um meme. Responder com interesse aproxima; ignorar afasta (Driver e Gottman, 2004).' },
  { id: 'r.lembrei', frente: 'Quem recebe um “lembrei de você” gosta mais ou menos do que quem manda imagina?', verso: 'Mais. Subestimamos o efeito de procurar alguém, ainda mais de surpresa (Liu e colegas, 2022).' },
  { id: 'r.elogio', frente: 'Por que elogiamos menos do que deveríamos?', verso: 'Subestimamos o quanto o elogio alegra e superestimamos o constrangimento (Zhao e Epley, 2021).' },
  { id: 'r.horas', frente: 'Quanto tempo junto leva, mais ou menos, para virar amigo próximo?', verso: 'Mais de 200 horas, segundo Hall (2019). Conversar e se divertir contam mais que só estar no mesmo lugar.' },
  { id: 'r.voz', frente: 'Texto, áudio, vídeo ou pessoalmente: qual aproxima mais?', verso: 'Pessoalmente, depois vídeo, depois áudio, por último texto (Sherman, Michikyan e Greenfield, 2013).' },
  { id: 'r.ligacao', frente: 'Uma ligação costuma ser mais ou menos estranha do que tememos?', verso: 'Menos. E a voz cria mais ligação que o texto (Kumar e Epley, 2021).' },
  { id: 'r.presente', frente: 'O preço do presente importa tanto quanto quem dá imagina?', verso: 'Não. Quem dá acha que caro gera mais gratidão; quem recebe quase não liga para o preço (Flynn e Adams, 2009).' },
  { id: 'r.elogio-abstrato', frente: 'Como elogiar alguém com autoestima baixa para o elogio “colar”?', verso: 'Dizer por que aquilo importa para você e o que significa, não só o elogio solto (Marigold, Holmes e Ross, 2007).' },
  { id: 'r.abrir', frente: 'Como a proximidade cresce numa conversa, segundo Aron (1997)?', verso: 'Quando os dois se abrem aos poucos, das perguntas leves às mais pessoais, e ambos respondem.' },
].map((c) => ({ ...c, modulo: 'relacoes', nivel: 1 as const }));
