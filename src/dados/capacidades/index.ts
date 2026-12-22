// Mapa de capacidades: mede o que você sabe fazer em cada habilidade e acompanha a sua
// evolução, comparada só com você. Não é QI e não compara com outras pessoas.
// As respostas ficam guardadas como escritas (módulo "capacidades", tipo "questionario").
import type { CartaoConteudo } from '../../conteudo';
import { MATEMATICA, lerNumero } from './matematica';
import { PORTUGUES, QUESTOES_PORTUGUES } from './portugues';
import { PORTUGUES_ENEM, QUESTOES_PORTUGUES_ENEM } from './portuguesEnem';
import { MATEMATICA_ENEM } from './matematicaEnem';
import { ESTUDO, QUESTOES_ESTUDO } from './estudo';
import type { Habilidade, Questao, Rng } from './tipos';

export type { Habilidade, Questao, Rng } from './tipos';
export { lerNumero };

export type AreaCap = {
  id: 'matematica' | 'portugues' | 'estudo' | 'matematica-enem' | 'portugues-enem';
  /** onde fica guardado (não muda) */
  indice: number;
  /** a matéria a que pertence: matematica, portugues ou estudo */
  materia: 'matematica' | 'portugues' | 'estudo';
  nome: string;
  resumo: string;
  habilidades: Habilidade[];
};

export const AREAS_CAP: AreaCap[] = [
  { id: 'matematica', indice: 0, materia: 'matematica', nome: 'Matemática básica', resumo: 'Das quatro operações às equações do 1º grau, em oito degraus.', habilidades: MATEMATICA },
  { id: 'matematica-enem', indice: 3, materia: 'matematica', nome: 'Matemática do ENEM', resumo: 'Estatística, contagem, probabilidade, geometria, escalas, funções e juros: o que mais cai na prova.', habilidades: MATEMATICA_ENEM },
  { id: 'portugues', indice: 1, materia: 'portugues', nome: 'Português: ortografia', resumo: 'Acento, letras que confundem, porquês, palavras parecidas e crase.', habilidades: PORTUGUES },
  { id: 'portugues-enem', indice: 4, materia: 'portugues', nome: 'Português do ENEM: leitura e linguagem', resumo: 'Inferência, gêneros, funções e figuras de linguagem, variação, coesão, concordância e literatura.', habilidades: PORTUGUES_ENEM },
  { id: 'estudo', indice: 2, materia: 'estudo', nome: 'Como estudar', resumo: 'Estudar do jeito que funciona, ler texto difícil, achar a ideia principal, resumir, argumentar e escrever um parágrafo.', habilidades: ESTUDO },
];
export const areasDaMateria = (materia: string) => AREAS_CAP.filter((a) => a.materia === materia);

export const MODULO_CAP = 'capacidades';
export const areaCapPorId = new Map(AREAS_CAP.map((a) => [a.id, a]));
export const habilidadePorId = new Map(AREAS_CAP.flatMap((a) => a.habilidades.map((h) => [h.id, h] as const)));
export const areaDaHabilidade = (id: string) => AREAS_CAP.find((a) => a.habilidades.some((h) => h.id === id))!;

/** Sorteio com semente, para os testes poderem repetir. */
export function sorteio(semente = Date.now()): Rng {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function embaralhar<T>(xs: T[], r: Rng): T[] {
  const out = xs.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Embaralha as opções de uma questão de escolha, mantendo a resposta certa. */
function misturarOpcoes(q: Questao, r: Rng): Questao {
  if (q.tipo !== 'escolha' || !q.opcoes) return q;
  const ordem = embaralhar(q.opcoes.map((_, i) => i), r);
  return { ...q, opcoes: ordem.map((i) => q.opcoes![i]), resposta: ordem.indexOf(q.resposta) };
}

/** n questões de uma habilidade: geradas (matemática) ou sorteadas do banco sem repetir (português). */
export function questoesDe(h: Habilidade, n: number, r: Rng): Questao[] {
  if (h.gerar) return Array.from({ length: n }, () => misturarOpcoes(h.gerar!(r), r));
  return embaralhar(h.banco ?? [], r).slice(0, n).map((q) => misturarOpcoes(q, r));
}

/** Teste da área: 3 questões de cada habilidade, na ordem dos degraus. */
export const POR_HABILIDADE_NO_TESTE = 3;
export function montarTeste(area: AreaCap, r: Rng): Questao[] {
  return area.habilidades.flatMap((h) => questoesDe(h, POR_HABILIDADE_NO_TESTE, r));
}

export const TAMANHO_TREINO = 8;

export function confere(q: Questao, resposta: string | number): boolean {
  if (q.tipo === 'escolha') return resposta === q.resposta;
  const n = typeof resposta === 'number' ? resposta : lerNumero(resposta);
  return n !== null && Math.abs(n - q.resposta) < 0.0051 // aceita arredondar para duas casas;
}

// ---- Sessões guardadas e o mapa ----

export type Resposta = { h: string; q: string; ok: boolean };
export type Sessao = { modo: 'teste' | 'treino'; habilidade?: string; /** veio do treino do dia */ diario?: boolean; /** veio de uma aula explicada */ aula?: boolean; respostas: Resposta[] };
export type SessaoDatada = Sessao & { em: Date };

export function lerSessao(texto: string): Sessao | null {
  try {
    const s = JSON.parse(texto);
    return s && Array.isArray(s.respostas) && (s.modo === 'teste' || s.modo === 'treino') ? (s as Sessao) : null;
  } catch {
    return null;
  }
}

export type Situacao = 'sem-dados' | 'comecando' | 'progredindo' | 'firme';
export const SITUACOES: Record<Situacao, { nome: string; explica: string }> = {
  'sem-dados': { nome: 'Ainda não medido', explica: 'Faça o teste ou um treino.' },
  comecando: { nome: 'Começando', explica: 'Menos da metade certa nas últimas respostas.' },
  progredindo: { nome: 'Progredindo', explica: 'Entre metade e quatro quintos certos.' },
  firme: { nome: 'Firme', explica: 'Quatro quintos ou mais certos nas últimas respostas.' },
};

/** Quantas respostas recentes contam para a situação de cada habilidade. */
export const JANELA = 10;
export const MINIMO = 3;

export type Estimativa = { habilidade: string; respostas: number; acertos: number; taxa: number | null; situacao: Situacao };

/** Situação de cada habilidade pelas últimas respostas (de testes e treinos). */
export function mapaDaArea(area: AreaCap, sessoes: SessaoDatada[]): Estimativa[] {
  const ordenadas = sessoes.slice().sort((a, b) => a.em.getTime() - b.em.getTime());
  const todas = ordenadas.flatMap((s) => s.respostas);
  return area.habilidades.map((h) => {
    const ultimas = todas.filter((x) => x.h === h.id).slice(-JANELA);
    const acertos = ultimas.filter((x) => x.ok).length;
    if (ultimas.length < MINIMO) return { habilidade: h.id, respostas: ultimas.length, acertos, taxa: null, situacao: 'sem-dados' };
    const taxa = acertos / ultimas.length;
    return { habilidade: h.id, respostas: ultimas.length, acertos, taxa, situacao: taxa >= 0.8 ? 'firme' : taxa >= 0.5 ? 'progredindo' : 'comecando' };
  });
}

/** O próximo degrau a treinar: o primeiro que não está firme. */
export function proximoDegrau(area: AreaCap, mapa: Estimativa[]): Habilidade | undefined {
  const i = mapa.findIndex((e) => e.situacao !== 'firme');
  return i >= 0 ? area.habilidades[i] : undefined;
}

/** Resultado de cada teste da área, do mais antigo ao mais novo, para ver a evolução. */
export function evolucao(area: AreaCap, sessoes: SessaoDatada[]) {
  return sessoes
    .filter((s) => s.modo === 'teste')
    .sort((a, b) => a.em.getTime() - b.em.getTime())
    .map((s) => ({
      em: s.em,
      total: s.respostas.length,
      acertos: s.respostas.filter((x) => x.ok).length,
      porHabilidade: area.habilidades.map((h) => {
        const rs = s.respostas.filter((x) => x.h === h.id);
        return { habilidade: h.id, acertos: rs.filter((x) => x.ok).length, total: rs.length };
      }),
    }));
}

// ---- Erros de português viram cartões nas revisões ----

export const prefixoCartaoCap = 'c.';
export const CARTOES_CAP: CartaoConteudo[] = [...QUESTOES_PORTUGUES, ...QUESTOES_PORTUGUES_ENEM, ...QUESTOES_ESTUDO].map((q) => ({
  id: `c.${q.id}`,
  modulo: MODULO_CAP,
  nivel: 1,
  frente: `${q.enunciado} (${q.opcoes!.join(' / ')})`,
  verso: `${q.opcoes![q.resposta]}. ${q.explicacao}`,
}));
export const cartaoDaQuestao = (q: Questao) => (habilidadePorId.get(q.habilidade)?.banco ? `c.${q.id}` : null);

// ---- Treino do dia: poucos minutos, as duas áreas misturadas ----

/** Questões por área no treino do dia: 3 do degrau atual e 1 de revisão de um degrau anterior. */
export const NO_DEGRAU_ATUAL = 3;
export const DE_REVISAO = 1;

/** Qual degrau cada área treina hoje e qual degrau anterior volta para revisão. */
export function planoDoDia(area: AreaCap, mapa: Estimativa[], r: Rng) {
  const atual = proximoDegrau(area, mapa) ?? area.habilidades[area.habilidades.length - 1];
  const i = area.habilidades.indexOf(atual);
  const anteriores = area.habilidades.slice(0, i);
  const revisao = anteriores.length ? anteriores[Math.floor(r() * anteriores.length)] : undefined;
  return { atual, revisao };
}

/**
 * As áreas do treino do dia: uma de matemática e uma de português. Em cada matéria, a primeira área
 * que ainda tem degrau por firmar (o básico antes do ENEM).
 */
export function areasDoDia<T extends { area: AreaCap; mapa: Estimativa[] }>(todas: T[]): T[] {
  return (['matematica', 'portugues'] as const).map((m) => {
    const da = todas.filter((x) => x.area.materia === m);
    return da.find((x) => proximoDegrau(x.area, x.mapa)) ?? da[da.length - 1];
  });
}

/**
 * Monta o treino do dia: em cada área, o degrau que ainda não está firme e um degrau anterior,
 * para não esquecer. As áreas se alternam (prática intercalada).
 */
export function montarDiario(areas: { area: AreaCap; mapa: Estimativa[] }[], r: Rng): Questao[] {
  const blocos = areas.map(({ area, mapa }) => {
    const { atual, revisao } = planoDoDia(area, mapa, r);
    const qs = questoesDe(atual, NO_DEGRAU_ATUAL + (revisao ? 0 : DE_REVISAO), r);
    if (revisao) qs.push(...questoesDe(revisao, DE_REVISAO, r));
    return embaralhar(qs, r);
  });
  const out: Questao[] = [];
  const maior = Math.max(...blocos.map((b) => b.length));
  for (let k = 0; k < maior; k++) for (const b of blocos) if (b[k]) out.push(b[k]);
  return out;
}

const diaDe = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Dias seguidos com treino do dia, contando hoje (ou ontem, se hoje ainda não treinou). */
export function diasSeguidos(datas: Date[], hoje = new Date()): number {
  const dias = new Set(datas.map(diaDe));
  const umDia = 86400000;
  let d = diaDe(hoje);
  if (!dias.has(d)) d -= umDia;
  let n = 0;
  while (dias.has(d)) {
    n++;
    d = diaDe(new Date(d - umDia / 2));
  }
  return n;
}

export const treinouHoje = (datas: Date[], hoje = new Date()) => datas.some((d) => diaDe(d) === diaDe(hoje));
