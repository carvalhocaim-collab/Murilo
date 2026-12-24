// O caminho de cada relação: o quanto você já conhece a pessoa, o próximo passo para conhecer melhor,
// o que fazer quando ela não responde e uma sugestão por dia que vai além da conversa.
// Nada aqui adivinha o motivo de um silêncio: o app só ajuda a não insistir e a respeitar o espaço.

import { programasNovos } from './aproximar';
import { comArtigo, lembretesDeHoje, perguntaSobre } from './lembrar';
import { diasAte, diasDesde, ultimaConversa, type Pessoa } from './relacoes';
import { ITENS_RETRATO } from './retrato';
import { tipoDe } from './vinculos';

export type Aba = 'ficha' | 'guia' | 'plano' | 'conversas' | 'treino';

type Item = { id: string; pontos: number; feito: (p: Pessoa) => boolean; passo: (nome: string) => string; aba: Aba; onde: string };

const conta = <T,>(xs: T[] | undefined, f: (x: T) => boolean = () => true) => (xs ?? []).filter(f).length;

/** O que conta para conhecer alguém, na ordem em que vale a pena fazer. Soma 100. */
export const ITENS_CONHECER: Item[] = [
  { id: 'fatos', pontos: 10, feito: (p) => p.disse.length >= 3, passo: (n) => `Anote 3 coisas que ${n} contou ou mostrou.`, aba: 'ficha', onde: 'Anotar, na aba Ficha' },
  { id: 'gostos', pontos: 10, feito: (p) => p.favoritos.length >= 5, passo: (n) => `Junte 5 favoritos de ${n}: comida, música, série, lugar…`, aba: 'ficha', onde: 'Anotar → Favorito' },
  { id: 'data', pontos: 10, feito: (p) => p.datas.length >= 1, passo: (n) => `Descubra o aniversário de ${n}.`, aba: 'ficha', onde: 'Datas, na aba Ficha' },
  { id: 'evitar', pontos: 10, feito: (p) => p.evitar.length >= 1, passo: (n) => `Descubra algo que ${n} não gosta, para evitar.`, aba: 'ficha', onde: 'Anotar → Evitar' },
  { id: 'retrato', pontos: 10, feito: (p) => conta(p.retrato?.respostas, (v) => v > 0) === ITENS_RETRATO.length, passo: (n) => `Faça o Retrato de ${n}: 15 frases, 2 minutos.`, aba: 'ficha', onde: 'Retrato, na aba Ficha' },
  { id: 'jeito', pontos: 10, feito: (p) => conta(p.jeito?.exemplos) >= 5, passo: (n) => `Guarde 5 mensagens de ${n} para o app aprender o jeito de escrever.`, aba: 'ficha', onde: 'Jeito de falar, na aba Ficha' },
  { id: 'conversas', pontos: 10, feito: (p) => p.conversas.length >= 3, passo: (n) => `Registre 3 conversas com ${n} no diário.`, aba: 'conversas', onde: 'Diário, na aba Conversas' },
  { id: 'mapa', pontos: 10, feito: (p) => conta(p.mapa, (r) => !!r.resultado) >= 4, passo: (n) => `Confira 4 perguntas do Mapa com ${n}.`, aba: 'plano', onde: 'Mapa, na aba Plano' },
  { id: 'previsoes', pontos: 10, feito: (p) => conta(p.previsoes, (v) => !!v.resultado) >= 3, passo: (n) => `Preveja e confira 3 respostas de ${n}.`, aba: 'conversas', onde: 'Prever e conferir, na aba Conversas' },
  { id: 'fundo', pontos: 10, feito: (p) => conta(p.mapa, (r) => !!r.resultado) >= 10 && p.disse.length >= 10, passo: (n) => `Vá mais fundo: 10 fatos e 10 perguntas do Mapa conferidas com ${n}.`, aba: 'plano', onde: 'Mapa e Anotar' },
];

export const NIVEIS = [
  { min: 0, nome: 'Começando', descricao: 'Você ainda está descobrindo quem é essa pessoa.' },
  { min: 25, nome: 'Conhecendo', descricao: 'Já dá para acertar algumas coisas, mas falta muito.' },
  { min: 50, nome: 'Entendendo', descricao: 'Você conhece os gostos e o jeito. Agora é aprofundar.' },
  { min: 80, nome: 'Conhece bem', descricao: 'Você conhece o mundo dessa pessoa. Continue atualizando: gente muda.' },
];

/** O quanto você conhece a pessoa (0 a 100), o nível e o próximo passo. Sobe a cada coisa anotada. */
export function conhecimento(p: Pessoa) {
  const nome = p.nome.split(/\s+/)[0];
  const feitos = ITENS_CONHECER.filter((i) => i.feito(p));
  const pontos = feitos.reduce((s, i) => s + i.pontos, 0);
  const nivel = [...NIVEIS].reverse().find((n) => pontos >= n.min)!;
  const proximoNivel = NIVEIS.find((n) => n.min > pontos) ?? null;
  const falta = ITENS_CONHECER.find((i) => !i.feito(p));
  return {
    pontos,
    nivel,
    proximoNivel,
    feitos: feitos.length,
    total: ITENS_CONHECER.length,
    proximo: falta ? { id: falta.id, texto: falta.passo(nome), aba: falta.aba, onde: falta.onde } : null,
  };
}

// ---------------------------------------------------------------------------
// Quando ela não responde
// ---------------------------------------------------------------------------

export type Silencio = { fase: 'agora' | 'esperar' | 'leve' | 'espaco'; titulo: string; texto: string; exemplo?: string; dias: number };

const horasDesde = (d: Date, agora: Date) => (agora.getTime() - new Date(d).getTime()) / 36e5;

/**
 * O que fazer quando você mandou mensagem e ainda não teve resposta.
 * Não diz por que ela não respondeu (pode ser qualquer coisa). Só evita insistir e lembra de respeitar o espaço.
 */
export function conselhoSilencio(p: Pessoa, agora = new Date()): Silencio | null {
  const a = p.aguardando;
  if (!a) return null;
  const h = horasDesde(a.desde, agora);
  const dias = Math.floor(h / 24);
  const nome = p.nome.split(/\s+/)[0];
  const jaMandouLeve = !!a.leveEm;
  if (h < 12) {
    return { fase: 'agora', dias, titulo: 'Faz pouco tempo', texto: `Ainda é cedo. As pessoas respondem no tempo delas: aula, trabalho, cansaço, celular longe. Não mande outra mensagem agora. Faça outra coisa e deixe o celular de lado um pouco.` };
  }
  if (h < 72 && !jaMandouLeve) {
    return { fase: 'esperar', dias, titulo: 'Espere mais um pouco', texto: `Um ou dois dias sem resposta é comum e não quer dizer nada sozinho. Evite cobrar (“você viu?”, “tá brava?”). Se quiser fazer algo, prefira um gesto que não peça resposta, como reagir a algo que ${nome} postou.` };
  }
  if (!jaMandouLeve) {
    return {
      fase: 'leve', dias, titulo: 'Uma mensagem leve, sem cobrança',
      texto: `Já faz ${dias} dias. Se quiser, mande uma mensagem só, leve, que não cobre resposta e deixe ${nome} à vontade. Depois disso, espere a resposta.`,
      exemplo: tipoDe(p) === 'amor' ? 'Lembrei de você hoje 💛 sem pressa pra responder, tá? Só queria saber se tá tudo bem.' : 'Ei, sem pressa! Só passando pra dizer que lembrei de você. Quando der, me conta como você tá.',
    };
  }
  return {
    fase: 'espaco', dias, titulo: 'Agora é dar espaço',
    texto: `Você já mandou uma mensagem leve. Mais mensagens agora tendem a pesar. Dê espaço e cuide de você e de outras amizades. Se ${nome} pediu um tempo, respeite. Se o silêncio durar muito e você ficar preocupado, fale com alguém próximo de vocês.`,
  };
}

// ---------------------------------------------------------------------------
// Sugestão do dia: além da conversa
// ---------------------------------------------------------------------------

export type TipoSugestao = 'conversa' | 'gesto' | 'programa' | 'tempo' | 'espaco' | 'data' | 'perguntar';
export type Sugestao = { tipo: TipoSugestao; titulo: string; texto: string; lembreteId?: string };

/** O que você achou de uma sugestão que fez: aproximou (1), tanto faz (0) ou não funcionou (-1). */
export type Retorno = { id: string; tipo: TipoSugestao; texto: string; nota: 1 | 0 | -1; em: Date };

const ROTULO_TIPO: Record<TipoSugestao, string> = { conversa: 'Puxar conversa', gesto: 'Gestos', programa: 'Programas', tempo: 'Tempo junto', espaco: 'Dar espaço', data: 'Datas', perguntar: 'Perguntar depois' };

/**
 * O que funciona com a pessoa, por tipo de sugestão. A média começa neutra (como se houvesse um retorno 0)
 * para que um único "não funcionou" não apague um tipo inteiro.
 */
export function oQueFunciona(p: Pessoa) {
  const por = new Map<TipoSugestao, { soma: number; n: number }>();
  for (const r of p.retornos ?? []) {
    const x = por.get(r.tipo) ?? { soma: 0, n: 0 };
    por.set(r.tipo, { soma: x.soma + r.nota, n: x.n + 1 });
  }
  return [...por.entries()]
    .map(([tipo, { soma, n }]) => ({ tipo, rotulo: ROTULO_TIPO[tipo], n, media: soma / (n + 1) }))
    .sort((a, b) => b.media - a.media);
}

/** Textos marcados como "não funcionou": não voltam. */
const evitados = (p: Pessoa) => new Set((p.retornos ?? []).filter((r) => r.nota < 0).map((r) => r.texto));

/** Ordena os tipos do dia pelo que funciona: os que aproximam aparecem mais; os que não funcionam, raramente. */
function ordemAprendida(p: Pessoa, base: TipoSugestao[], k: number): TipoSugestao[] {
  const media = new Map(oQueFunciona(p).map((x) => [x.tipo, x.media]));
  const peso = (t: TipoSugestao) => 1 + 2 * (media.get(t) ?? 0); // de -1 a 3
  const bolsa: TipoSugestao[] = [];
  for (const t of base) {
    const w = peso(t);
    // um tipo que não funciona ainda aparece de vez em quando (1 a cada ~10 dias), para dar outra chance
    const vezes = w <= 0.2 ? (k % 10 === 0 ? 1 : 0) : Math.round(w * 2);
    for (let i = 0; i < vezes; i++) bolsa.push(t);
  }
  return bolsa.length ? bolsa : base;
}

const diaDoAno = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);

const GESTOS = [
  (n: string, fav?: string) => (fav ? `Mande algo ligado a ${fav}: um vídeo, uma música, um meme. Sem pedir nada em troca.` : `Mande algo que lembre ${n}: um vídeo, uma música, um meme.`),
  (n: string) => `Lembre de algo que ${n} contou e pergunte como ficou. Mostra que você prestou atenção.`,
  (n: string) => `Elogie algo específico que ${n} fez, não a aparência: um desenho, uma ideia, um jeito de ajudar.`,
  (n: string) => `Agradeça ${n} por algo pequeno que fez por você.`,
];
const TEMPO = [
  (n: string) => `Proponha algo simples para fazer junto com ${n}, mesmo à distância: ver um episódio ao mesmo tempo, jogar uma partida.`,
  (n: string) => `Se vocês se virem hoje, fique 10 minutos só com ${n}, sem celular.`,
];

/** Uma sugestão por dia, que se adapta: sem resposta → gesto ou espaço; data perto → preparar; senão, alterna conversa, gesto, programa e tempo junto. */
export function sugestaoDoDia(p: Pessoa, hoje = new Date()): Sugestao {
  const nome = p.nome.split(/\s+/)[0];
  const s = conselhoSilencio(p, hoje);
  if (s && (s.fase === 'espaco' || s.fase === 'agora')) return { tipo: 'espaco', titulo: 'Hoje: dar espaço', texto: s.fase === 'espaco' ? `Hoje não mande mensagem para ${nome}. Invista em outra coisa: estudo, outras amizades, você.` : `Você acabou de mandar mensagem. Hoje, deixe ${nome} responder com calma.` };
  const lembrete = lembretesDeHoje(p, hoje)[0];
  if (lembrete) return { tipo: 'perguntar', titulo: `Hoje: perguntar sobre ${comArtigo(lembrete.assunto)}`, texto: `${nome} contou: “${lembrete.trecho}”. Pergunte como foi, com o seu jeito. Por exemplo: “${perguntaSobre(lembrete)}”`, lembreteId: lembrete.id };
  for (const d of p.datas) {
    const dias = diasAte(d.dia, hoje);
    if (dias >= 0 && dias <= 7) return { tipo: 'data', titulo: `${d.titulo} ${dias === 0 ? 'é hoje' : `em ${dias} dias`}`, texto: dias === 0 ? `Mande uma mensagem carinhosa para ${nome} hoje.` : `Comece a preparar algo para ${nome}: um presente simples, uma carta, um programa.` };
  }
  const fav = [...p.favoritos].sort((a, b) => +new Date(b.em) - +new Date(a.em))[diaDoAno(hoje) % Math.max(p.favoritos.length, 1)]?.texto;
  const k = diaDoAno(hoje);
  if (s) return { tipo: 'gesto', titulo: 'Hoje: um gesto que não cobra resposta', texto: GESTOS[k % GESTOS.length](nome, fav) };
  const ult = ultimaConversa(p);
  const semConversa = ult ? diasDesde(new Date(ult), hoje) : 99;
  const base: TipoSugestao[] = semConversa >= 5 ? ['conversa', 'gesto', 'programa', 'tempo'] : ['gesto', 'programa', 'tempo', 'conversa'];
  const ordem = ordemAprendida(p, base, k);
  const fora = evitados(p);
  const programas = programasNovos(p, 4);
  const montar = (tipo: TipoSugestao, i: number): Sugestao => {
    if (tipo === 'conversa') return { tipo, titulo: 'Hoje: puxar conversa', texto: fav ? `Pergunte a ${nome} sobre ${fav}: o que tem de novo, o que tem achado.` : `Faça a ${nome} uma pergunta aberta sobre algo que está vivendo agora.` };
    if (tipo === 'programa') return { tipo, titulo: 'Hoje: pensar num programa', texto: programas[(k + i) % programas.length] };
    if (tipo === 'tempo') return { tipo, titulo: 'Hoje: tempo junto', texto: TEMPO[(k + i) % TEMPO.length](nome) };
    return { tipo: 'gesto', titulo: 'Hoje: um gesto', texto: GESTOS[(k + i) % GESTOS.length](nome, fav) };
  };
  // tenta algumas combinações até achar uma que você não marcou como "não funcionou"
  for (let i = 0; i < 8; i++) {
    const s = montar(ordem[(k + i) % ordem.length], i);
    if (s.texto && !fora.has(s.texto)) return s;
  }
  return montar(ordem[k % ordem.length], 0);
}
