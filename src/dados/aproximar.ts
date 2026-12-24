import { comArtigo, lembretesDeHoje } from './lembrar';
// Relações, Fase 2: Mapa do amor, programas novos, círculos de proximidade, marcos da relação e a ação do dia.

import type { Escrita } from './db';
import { licoesFeitas } from './jogo';
import {
  diasAte, diasDesde, ultimaConversa, type Categoria, type Pessoa,
} from './relacoes';
import { ITENS_RETRATO } from './retrato';
import { proximaLicao } from './trilhaRelacoes';
import { tipoDe } from './vinculos';

// ---------- Mapa do amor (Gottman): quanto você conhece do mundo da pessoa ----------

export type RespostaMapa = {
  /** id da pergunta */
  id: string;
  palpite: string;
  resposta?: string;
  resultado?: 'acertei' | 'quase' | 'errei';
  em: Date;
  conferidaEm?: Date;
};

export type PerguntaMapa = { id: string; grupo: 'agora' | 'sonhos' | 'gostos' | 'historia'; texto: string };

export const GRUPOS_MAPA: { id: PerguntaMapa['grupo']; nome: string }[] = [
  { id: 'agora', nome: 'A vida agora' },
  { id: 'sonhos', nome: 'Sonhos e medos' },
  { id: 'gostos', nome: 'Gostos' },
  { id: 'historia', nome: 'História' },
];

/** Perguntas no espírito dos “mapas do amor” de Gottman. Valem para amizades e família também. */
export const PERGUNTAS_MAPA: PerguntaMapa[] = [
  { id: 'preocupa', grupo: 'agora', texto: 'O que mais preocupa {nome} nesta semana?' },
  { id: 'animada', grupo: 'agora', texto: 'Com o que {nome} anda animada(o) ultimamente?' },
  { id: 'estresse', grupo: 'agora', texto: 'Qual a maior fonte de estresse de {nome} hoje?' },
  { id: 'amigos', grupo: 'agora', texto: 'Quem são as pessoas mais próximas de {nome} agora, fora você?' },
  { id: 'sonho', grupo: 'sonhos', texto: 'Qual é um sonho grande de {nome} para a vida?' },
  { id: 'medo', grupo: 'sonhos', texto: 'Do que {nome} tem medo, de verdade?' },
  { id: 'futuro', grupo: 'sonhos', texto: 'Como {nome} imagina a própria vida daqui a cinco anos?' },
  { id: 'orgulho', grupo: 'sonhos', texto: 'Do que {nome} mais se orgulha em si?' },
  { id: 'relaxar', grupo: 'gostos', texto: 'O que {nome} faz para relaxar depois de um dia ruim?' },
  { id: 'cuidado', grupo: 'gostos', texto: 'O que faz {nome} se sentir cuidada(o) por alguém?' },
  { id: 'dia-perfeito', grupo: 'gostos', texto: 'Como seria um dia perfeito para {nome}?' },
  { id: 'irrita', grupo: 'gostos', texto: 'O que irrita {nome} mais do que deveria?' },
  { id: 'infancia', grupo: 'historia', texto: 'Qual é uma lembrança boa da infância de {nome}?' },
  { id: 'momento-dificil', grupo: 'historia', texto: 'Qual foi um momento difícil que marcou {nome}?' },
  { id: 'pessoa-importante', grupo: 'historia', texto: 'Quem foi uma pessoa importante na formação de {nome}?' },
  { id: 'mudou', grupo: 'historia', texto: 'O que mudou em {nome} no último ano?' },
];

export const perguntaMapaPorId = new Map(PERGUNTAS_MAPA.map((q) => [q.id, q]));

export const textoPergunta = (q: PerguntaMapa, nome: string) => q.texto.replaceAll('{nome}', nome);

/** Quanto do mapa você já conhece: respondidas (palpite), conferidas e acerto (quase vale meio). */
export function progressoMapa(p: Pessoa) {
  const r = p.mapa ?? [];
  const conf = r.filter((x) => x.resultado);
  const pts = conf.reduce((s, x) => s + (x.resultado === 'acertei' ? 1 : x.resultado === 'quase' ? 0.5 : 0), 0);
  return {
    total: PERGUNTAS_MAPA.length,
    respondidas: r.length,
    conferidas: conf.length,
    taxa: conf.length ? Math.round((pts / conf.length) * 100) : null,
  };
}

/** Próximas perguntas do mapa ainda sem palpite, na ordem dos grupos. */
export const perguntasLivres = (p: Pessoa) => PERGUNTAS_MAPA.filter((q) => !(p.mapa ?? []).some((r) => r.id === q.id));

// ---------- Programas novos (Aron e colegas, 2000) ----------

const NOVIDADES: Record<Categoria, (f: string) => string> = {
  comida: (f) => `Cozinhar juntos uma receita nova que leve ${f}, ou provar uma versão de outro país.`,
  musica: (f) => `Ir a um show pequeno ou montar juntos uma playlist de descobertas parecidas com ${f}.`,
  filme: (f) => `Ver algo do mesmo estilo de ${f} que nenhum dos dois conhece, e comentar no fim.`,
  jogo: (f) => `Jogar juntos um jogo novo para os dois, parecido com ${f}, ou um de tabuleiro cooperativo.`,
  esporte: (f) => `Experimentar juntos um esporte que nenhum dos dois pratica, ou assistir a ${f} num lugar diferente.`,
  hobby: (f) => `Fazer uma oficina de algo novo ligado a ${f}: aprender junto aproxima.`,
  lugar: (f) => `Descobrir um lugar parecido com ${f} que vocês ainda não conhecem.`,
  presente: (f) => `Fazer juntos, à mão, algo que lembre ${f}, em vez de comprar pronto.`,
  assunto: (f) => `Visitar uma exposição, museu ou palestra sobre ${f}.`,
  outro: (f) => `Pensar juntos numa forma nova de curtir ${f}.`,
};

const GERAIS = [
  'Fazer uma trilha ou passeio num bairro que vocês não conhecem.',
  'Aprender juntos o básico de algo novo por um vídeo: um truque de cartas, uma receita, um passo de dança.',
  'Um piquenique com uma regra: cada um leva algo que o outro nunca provou.',
  'Uma noite de perguntas profundas, uma de cada vez, sem celular.',
];

/** Programas novos e animados, a partir dos favoritos: novidade feita junto aproxima mais do que o conhecido. */
export function programasNovos(p: Pessoa, quantos = 4): string[] {
  const fav = [...p.favoritos].sort((a, b) => +new Date(b.em) - +new Date(a.em));
  const usadas = new Set<string>();
  const out: string[] = [];
  for (const f of fav) {
    if (usadas.has(f.categoria)) continue;
    usadas.add(f.categoria);
    out.push(NOVIDADES[f.categoria](f.texto));
    if (out.length >= quantos) return out;
  }
  for (const g of GERAIS) if (out.length < quantos) out.push(g);
  return out;
}

// ---------- Círculos de proximidade (Dunbar) ----------

export type Circulo = 1 | 2 | 3 | 4;

export const CIRCULOS: { id: Circulo; nome: string; tamanho: number; contatoDias: number; descricao: string }[] = [
  { id: 1, nome: 'Os mais próximos', tamanho: 5, contatoDias: 7, descricao: 'Quem você procuraria numa crise. Costuma caber umas 5 pessoas.' },
  { id: 2, nome: 'Amigos próximos', tamanho: 15, contatoDias: 30, descricao: 'Gente com quem você conta e conversa sempre. Umas 15.' },
  { id: 3, nome: 'Amigos', tamanho: 50, contatoDias: 90, descricao: 'Pessoas queridas que você vê de vez em quando. Umas 50.' },
  { id: 4, nome: 'Conhecidos', tamanho: 150, contatoDias: 365, descricao: 'Quem você conhece e cumprimenta. Até umas 150.' },
];

/** O círculo da pessoa: o que você escolheu ou, se não escolheu, um palpite pelo tipo de relação. */
export function circuloDe(p: Pessoa): Circulo {
  if (p.circulo) return p.circulo;
  const t = tipoDe(p);
  return t === 'amor' || t === 'pais' || t === 'irmaos' ? 1 : t === 'amizade' ? 2 : 3;
}

/** Dias sem conversa registrada além do esperado para o círculo, ou null se está em dia. */
export function afastamento(p: Pessoa, hoje = new Date()) {
  const c = CIRCULOS.find((x) => x.id === circuloDe(p))!;
  const ult = ultimaConversa(p);
  const dias = ult ? diasDesde(new Date(ult), hoje) : diasDesde(new Date(p.criadaEm), hoje);
  return { dias, semRegistro: !ult, afastando: dias > c.contatoDias, limite: c.contatoDias };
}

// ---------- Marcos da relação ----------

export type Marco = { id: string; nome: string; descricao: string; em?: Date };

export function marcosRelacao(p: Pessoa): Marco[] {
  const m: Marco[] = [];
  const conv = [...p.conversas].sort((a, b) => +new Date(a.em) - +new Date(b.em));
  if (conv.length) m.push({ id: 'primeira', nome: 'Primeira conversa', descricao: 'Registrou a primeira conversa.', em: new Date(conv[0].em) });
  const funda = conv.find((c) => (c.proximidade ?? 0) >= 5);
  if (funda) m.push({ id: 'funda', nome: 'Conversa profunda', descricao: 'Uma conversa marcada como muito próxima.', em: new Date(funda.em) });
  const pazes = conv.find((c) => /^reparo/i.test(c.plano));
  if (pazes) m.push({ id: 'pazes', nome: 'Fizeram as pazes', descricao: 'Usou o reparo depois de uma briga.', em: new Date(pazes.em) });
  if (conv.length >= 10) m.push({ id: 'dez', nome: 'Dez conversas', descricao: 'Dez conversas registradas.', em: new Date(conv[9].em) });
  if ((p.gratidao ?? []).length >= 5) m.push({ id: 'gratidao', nome: 'Cinco gratidões', descricao: 'Anotou cinco gratidões por esta pessoa.' });
  if (p.retrato && p.retrato.respostas.filter((v) => v > 0).length === ITENS_RETRATO.length) m.push({ id: 'retrato', nome: 'Retrato completo', descricao: 'Respondeu as 15 frases do retrato.', em: new Date(p.retrato.em) });
  if ((p.mapa ?? []).filter((r) => r.resultado).length >= 8) m.push({ id: 'mapa', nome: 'Mapa desenhado', descricao: 'Conferiu oito perguntas do mapa.' });
  if ((p.previsoes ?? []).filter((v) => v.resultado === 'acertei').length >= 3) m.push({ id: 'leitura', nome: 'Boa leitura', descricao: 'Acertou três previsões sobre a pessoa.' });
  return m;
}

// ---------- Ação do dia ----------

export type Acao = { texto: string; detalhe: string; href: string; tipo: 'data' | 'perguntar' | 'conferir' | 'contato' | 'mapa' | 'licao' | 'retrato' };

const nomeCurto = (p: Pessoa) => p.nome.split(/\s+/)[0];
const diaDoAno = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);

/** Uma ação só, para hoje. Primeiro o que é urgente; o resto varia de um dia para o outro. */
export function acaoDoDia(pessoas: Pessoa[], escritas: Escrita[], hoje = new Date()): Acao | null {
  // 1. Data importante em até 3 dias.
  for (const p of pessoas) for (const d of p.datas) {
    const dias = diasAte(d.dia, hoje);
    if (dias >= 0 && dias <= 3) {
      return { tipo: 'data', href: `#/pessoa/${p.id}`, texto: `${d.titulo} de ${nomeCurto(p)} é ${dias === 0 ? 'hoje' : dias === 1 ? 'amanhã' : `em ${dias} dias`}.`, detalhe: 'Planeje uma mensagem ou um gesto. Lembrar de datas é uma forma simples de cuidar.' };
    }
  }
  // 2. Perguntar sobre algo que a pessoa contou que ia acontecer.
  for (const p of pessoas) {
    const l = lembretesDeHoje(p, hoje)[0];
    if (l) return { tipo: 'perguntar', href: `#/pessoa/${p.id}`, texto: `Pergunte a ${nomeCurto(p)} sobre ${comArtigo(l.assunto)}.`, detalhe: `${nomeCurto(p)} tinha contado: “${l.trecho.slice(0, 90)}”. Perguntar depois mostra que você prestou atenção.` };
  }
  const opcoes: Acao[] = [];
  // 2. Previsões ou palpites do mapa esperando conferência.
  for (const p of pessoas) {
    const aberta = (p.previsoes ?? []).find((v) => !v.resultado);
    if (aberta) opcoes.push({ tipo: 'conferir', href: `#/pessoa/${p.id}`, texto: `Confira com ${nomeCurto(p)}: “${aberta.pergunta}”`, detalhe: `Você previu “${aberta.previsao}”. Pergunte e marque se acertou.` });
    const palpite = (p.mapa ?? []).find((r) => !r.resultado);
    const q = palpite && perguntaMapaPorId.get(palpite.id);
    if (q) opcoes.push({ tipo: 'mapa', href: `#/pessoa/${p.id}`, texto: `Pergunte a ${nomeCurto(p)}: “${textoPergunta(q, 'você')}”`, detalhe: 'Você já tem um palpite no Mapa. Agora confira com a pessoa.' });
  }
  // 3. Alguém dos dois círculos de dentro está sem contato faz tempo.
  for (const p of pessoas) {
    if (circuloDe(p) > 2) continue;
    const a = afastamento(p, hoje);
    if (a.afastando && !a.semRegistro) opcoes.push({ tipo: 'contato', href: `#/pessoa/${p.id}`, texto: `Mande um “lembrei de você” para ${nomeCurto(p)}.`, detalhe: `A última conversa registrada foi há ${a.dias} dias. Um oi surpresa vale mais do que parece.` });
  }
  // 4. Retrato por fazer.
  const semRetrato = pessoas.find((p) => !p.retrato?.respostas.some((v) => v > 0));
  if (semRetrato) opcoes.push({ tipo: 'retrato', href: `#/pessoa/${semRetrato.id}`, texto: `Faça o retrato de ${nomeCurto(semRetrato)}.`, detalhe: 'São 15 frases, uns 2 minutos. Ajuda a entender o jeito da pessoa.' });
  // 5. Próxima lição da trilha.
  const prox = proximaLicao(new Set(licoesFeitas(escritas).keys()));
  if (prox) opcoes.push({ tipo: 'licao', href: `#/relacoes/licao/${prox.id}`, texto: `Lição de hoje: ${prox.titulo}.`, detalhe: 'De 3 a 5 minutos, com uma prática para a vida real.' });
  if (!opcoes.length) return null;
  return opcoes[diaDoAno(hoje) % opcoes.length];
}
