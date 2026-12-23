/**
 * As matérias do Centro de Estudos, lado a lado: as sete áreas com aulas, matemática, português,
 * como estudar e a Filosofia do Rascunho. Daqui saem o painel do Início, a lição do dia em rodízio
 * e o progresso da semana de cada matéria.
 */
import { aulas, aulaPorId, cartaoPorId, ehCartaoDaTrilha, moduloPorId, temaBrasilPorId, type Aula } from '../conteudo';
import type { Escrita } from './db';
import { MODULO_DEFESA } from './defesa';
import { State, type Estados, type RegistroRevisao } from './srs';

export type TipoMateria = 'aulas' | 'capacidade' | 'rascunho';
export type Materia = {
  id: string;
  nome: string;
  tipo: TipoMateria;
  /** frase curta do que se aprende */
  resumo: string;
  /** índices das áreas em Capacidades, para as matérias de capacidade */
  indicesCap?: number[];
  /** entra no rodízio da lição do dia */
  rodizio: boolean;
};

export const MATERIAS: Materia[] = [
  { id: 'psicologia', nome: 'Psicologia', tipo: 'aulas', rodizio: true, resumo: 'Mente, emoções, hábitos, memória e desenvolvimento, com o que as pesquisas sustentam.' },
  { id: 'historia', nome: 'História', tipo: 'aulas', rodizio: true, resumo: 'Do mundo antigo ao Brasil de hoje, e como sabemos o que aconteceu.' },
  { id: 'sociologia', nome: 'Sociologia', tipo: 'aulas', rodizio: true, resumo: 'Desigualdade, trabalho, cultura e as forças que moldam a vida em grupo.' },
  { id: 'politica', nome: 'Política', tipo: 'aulas', rodizio: true, resumo: 'Poder, Estado, democracia e direitos.' },
  { id: 'economia', nome: 'Economia', tipo: 'aulas', rodizio: true, resumo: 'Mercado, trabalho, dinheiro, desenvolvimento e escolhas.' },
  { id: 'ciencias', nome: 'Ciências', tipo: 'aulas', rodizio: true, resumo: 'Como a ciência descobre, testa e se corrige.' },
  { id: 'filosofia', nome: 'Filosofia', tipo: 'aulas', rodizio: true, resumo: 'As grandes perguntas e os argumentos que a tradição deu a elas.' },
  { id: 'matematica', nome: 'Matemática', tipo: 'capacidade', indicesCap: [0, 3], rodizio: false, resumo: 'Do básico à matemática do ENEM, em degraus curtos com exercícios.' },
  { id: 'portugues', nome: 'Português', tipo: 'capacidade', indicesCap: [1, 4], rodizio: false, resumo: 'Ortografia, leitura e interpretação, linguagem e gramática que caem na prova.' },
  { id: 'estudo', nome: 'Como estudar', tipo: 'capacidade', indicesCap: [2], rodizio: false, resumo: 'Ler texto difícil, resumir, argumentar e escrever um parágrafo. Serve para todas as outras.' },
  { id: 'rascunho', nome: 'Filosofia do Rascunho', tipo: 'rascunho', rodizio: true, resumo: 'A sua filosofia: os módulos do Templo e a área do Rascunho.' },
];
export const materiaPorId = new Map(MATERIAS.map((m) => [m.id, m]));

/** Rascunho entra no rodízio só se não foi estudado nestes últimos dias (cerca de duas vezes por semana). */
export const PAUSA_RASCUNHO_DIAS = 3;
/** A partir de quantos dias sem estudo uma matéria já começada aparece como esquecida. */
export const DIAS_ESQUECIDA = 10;

const DIA = 86400000;
const diaDe = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** A que matéria pertence um cartão (por id). */
export function materiaDoCartao(id: string): string | undefined {
  const c = cartaoPorId.get(id);
  if (c?.modulo.startsWith('aula:')) return aulaPorId.get(c.modulo.slice(5))?.area;
  if (c?.modulo.startsWith('brasil:')) return temaBrasilPorId.get(c.modulo.slice(7))?.area;
  if (c?.modulo.startsWith('direito:')) return 'politica';
  if (c?.modulo === MODULO_DEFESA) return 'psicologia';
  if (id.startsWith('c.')) return undefined; // capacidades contam pelas sessões
  if (c && ehCartaoDaTrilha(id)) return 'rascunho';
  return undefined;
}

const MODULOS_RASCUNHO_ESCRITA = new Set(['rascunho', 'decisao']);
const INDICE_CAP = new Map(MATERIAS.flatMap((m) => (m.indicesCap ?? []).map((i) => [i, m.id] as const)));

/** A que matéria pertence um texto salvo. */
export function materiaDaEscrita(e: Escrita): string | undefined {
  if (e.modulo.startsWith('aula:')) return aulaPorId.get(e.modulo.slice(5))?.area;
  if (e.modulo.startsWith('brasil:')) return temaBrasilPorId.get(e.modulo.slice(7))?.area;
  // guardar um direito é só um marcador, não conta como estudo
  if (e.modulo.startsWith('direito:')) return e.tipo === 'decisao' ? undefined : 'politica';
  if (e.modulo === MODULO_DEFESA) return 'psicologia';
  if (e.modulo.startsWith('area:')) return e.modulo.slice(5);
  if (e.modulo === 'capacidades' && e.tipo === 'questionario') return INDICE_CAP.get(e.indice);
  if (MODULOS_RASCUNHO_ESCRITA.has(e.tipo) || e.modulo.startsWith('rascunho:')) return 'rascunho';
  if (moduloPorId.has(e.modulo)) return 'rascunho';
  return undefined;
}

export type Atividade = Map<string, Date[]>;

/** Todas as datas de estudo de cada matéria (revisões e textos). */
export function atividadePorMateria(revisoes: RegistroRevisao[], escritas: Escrita[]): Atividade {
  const out: Atividade = new Map(MATERIAS.map((m) => [m.id, [] as Date[]]));
  for (const r of revisoes) {
    const m = materiaDoCartao(r.cartao);
    if (m) out.get(m)?.push(r.em);
  }
  for (const e of escritas) {
    const m = materiaDaEscrita(e);
    if (m) out.get(m)?.push(e.em);
  }
  return out;
}

/**
 * Só o estudo de matéria nova (cartões vistos pela primeira vez e textos). É o que decide o rodízio:
 * as revisões misturam todas as matérias e não podem escolher a lição do dia.
 */
export const atividadeDeLicoes = (revisoes: RegistroRevisao[], escritas: Escrita[]): Atividade =>
  atividadePorMateria(revisoes.filter((r) => r.estadoAntes === State.New), escritas);

export const ultimaVez = (datas: Date[] = []) =>
  datas.length ? new Date(Math.max(...datas.map((d) => d.getTime()))) : undefined;

/** Dias desde a última vez (0 = hoje). undefined = nunca. */
export function diasSem(datas: Date[] | undefined, agora: Date): number | undefined {
  const u = ultimaVez(datas);
  return u === undefined ? undefined : Math.round((diaDe(agora) - diaDe(u)) / DIA);
}

/** Dias diferentes com estudo nos últimos 7 dias, contando hoje. */
export function diasNaSemana(datas: Date[] | undefined, agora: Date): number {
  const desde = diaDe(agora) - 6 * DIA;
  return new Set((datas ?? []).map(diaDe).filter((d) => d >= desde)).size;
}

/**
 * A matéria da lição de hoje. Se uma matéria do rodízio já foi estudada hoje, é ela (para a sessão não mudar
 * no meio do dia). Se não, a que está há mais tempo sem estudo, na ordem da lista; o Rascunho só entra
 * depois de alguns dias de pausa.
 */
export function materiaDoDia(atv: Atividade, agora: Date): Materia {
  const roda = MATERIAS.filter((m) => m.rodizio);
  const hoje = roda
    .map((m) => ({ m, u: ultimaVez(atv.get(m.id)) }))
    .filter((x) => x.u && diaDe(x.u) === diaDe(agora))
    .sort((a, b) => b.u!.getTime() - a.u!.getTime());
  if (hoje.length) return hoje[0].m;
  let melhor: Materia | undefined;
  let maior = -1;
  for (const m of roda) {
    const d = diasSem(atv.get(m.id), agora);
    if (m.id === 'rascunho' && d !== undefined && d < PAUSA_RASCUNHO_DIAS) continue;
    const peso = d === undefined ? 10000 : d;
    if (peso > maior) {
      maior = peso;
      melhor = m;
    }
  }
  return melhor ?? roda[0];
}

/** Matérias já começadas que ficaram muitos dias sem estudo. */
export function esquecidas(atv: Atividade, agora: Date): { m: Materia; dias: number }[] {
  return MATERIAS.flatMap((m) => {
    const d = diasSem(atv.get(m.id), agora);
    return d !== undefined && d >= DIAS_ESQUECIDA ? [{ m, dias: d }] : [];
  }).sort((a, b) => b.dias - a.dias);
}

export const aulasDaMateria = (id: string): Aula[] => aulas.filter((a) => a.area === id);

/** A próxima aula da matéria: a primeira, em ordem, que ainda tem cartões nunca estudados. */
export function proximaAula(id: string, estados: Estados): Aula | undefined {
  return aulasDaMateria(id).find((a) => a.cartoes.some((c) => !estados.has(c.id)));
}

/** A última aula da matéria terminada hoje: todos os cartões já vistos, e algum deles visto hoje pela primeira vez. */
export function aulaFeitaHoje(id: string, estados: Estados, agora: Date): Aula | undefined {
  const hoje = diaDe(agora);
  let melhor: { a: Aula; em: number } | undefined;
  for (const a of aulasDaMateria(id)) {
    const vistos = a.cartoes.flatMap((c) => estados.get(c.id)?.introduzidoEm.getTime() ?? []);
    if (!vistos.length || vistos.length < a.cartoes.length) continue;
    const em = Math.max(...vistos);
    if (em >= hoje && (!melhor || em > melhor.em)) melhor = { a, em };
  }
  return melhor?.a;
}
